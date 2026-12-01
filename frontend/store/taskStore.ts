import { create } from 'zustand'
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@kanban/shared'
import * as api from '@/lib/api'

export type Filters = {
  search: string
  status: TaskStatus | 'ALL'
  assigneeId: string | 'ALL' | 'NONE'
}

export type TaskStore = {
  tasks: Task[]
  users: User[]
  isLoading: boolean
  error: string | null
  filters: Filters
  modal: { isOpen: boolean; editingTaskId: string | null }
  /** Tâches avec une requête en vol : la carte est grisée pendant l'aller-retour. */
  pendingTaskIds: string[]

  fetchTasks: () => Promise<void>
  addTask: (input: CreateTaskInput) => Promise<void>
  updateTask: (id: string, patch: UpdateTaskInput) => Promise<void>
  moveTask: (id: string, status: TaskStatus) => Promise<void>
  assignTask: (id: string, assigneeId: string | null) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  setFilters: (patch: Partial<Filters>) => void
  resetFilters: () => void
  openModal: (taskId?: string) => void
  closeModal: () => void
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  status: 'ALL',
  assigneeId: 'ALL',
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur est survenue.'
}

function withoutPending(pending: string[], id: string): string[] {
  return pending.filter((pendingId) => pendingId !== id)
}

function replaceTask(tasks: Task[], updated: Task): Task[] {
  return tasks.map((task) => (task.id === updated.id ? updated : task))
}

export const useTaskStore = create<TaskStore>()((set, get) => ({
  tasks: [],
  users: [],
  isLoading: false,
  error: null,
  filters: DEFAULT_FILTERS,
  modal: { isOpen: false, editingTaskId: null },
  pendingTaskIds: [],

  /** Appelée une seule fois, au montage de `page.tsx`. */
  fetchTasks: async () => {
    set({ isLoading: true, error: null })
    try {
      const [tasks, users] = await Promise.all([api.getTasks(), api.getUsers()])
      set({ tasks, users, isLoading: false })
    } catch (error) {
      set({ isLoading: false, error: toMessage(error) })
    }
  },

  /** Erreur **relancée** : le formulaire reste ouvert et affiche le message. */
  addTask: async (input) => {
    try {
      const created = await api.createTask(input)
      // L'API trie par `createdAt` décroissant : la nouvelle tâche va en tête.
      set((state) => ({ tasks: [created, ...state.tasks], error: null }))
    } catch (error) {
      set({ error: toMessage(error) })
      throw error
    }
  },

  /** Erreur **relancée**, comme `addTask`. */
  updateTask: async (id, patch) => {
    try {
      const updated = await api.updateTask(id, patch)
      set((state) => ({ tasks: replaceTask(state.tasks, updated), error: null }))
    } catch (error) {
      set({ error: toMessage(error) })
      throw error
    }
  },

  /** Optimiste : la carte change de colonne tout de suite, retour arrière si l'API échoue. */
  moveTask: async (id, status) => {
    const previous = get().tasks.find((task) => task.id === id)
    if (!previous || previous.status === status) {
      return
    }

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, status } : task,
      ),
      pendingTaskIds: [...state.pendingTaskIds, id],
      error: null,
    }))

    try {
      const updated = await api.updateTask(id, { status })
      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        pendingTaskIds: withoutPending(state.pendingTaskIds, id),
      }))
    } catch (error) {
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? previous : task)),
        pendingTaskIds: withoutPending(state.pendingTaskIds, id),
        error: toMessage(error),
      }))
    }
  },

  assignTask: async (id, assigneeId) => {
    try {
      const updated = await api.updateTask(id, { assigneeId })
      set((state) => ({ tasks: replaceTask(state.tasks, updated), error: null }))
    } catch (error) {
      set({ error: toMessage(error) })
    }
  },

  deleteTask: async (id) => {
    try {
      await api.deleteTask(id)
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        error: null,
      }))
    } catch (error) {
      set({ error: toMessage(error) })
    }
  },

  setFilters: (patch) => {
    set((state) => ({ filters: { ...state.filters, ...patch } }))
  },

  resetFilters: () => {
    set({ filters: DEFAULT_FILTERS })
  },

  openModal: (taskId) => {
    set({ modal: { isOpen: true, editingTaskId: taskId ?? null } })
  },

  closeModal: () => {
    set({ modal: { isOpen: false, editingTaskId: null } })
  },
}))

/**
 * Sélecteurs **dérivés** : rien n'est dupliqué dans le store. Les composants les passent à
 * `useTaskStore` avec `useShallow` quand le résultat est un objet ou un tableau.
 */
export function selectFilteredTasks(state: TaskStore): Task[] {
  const { search, status, assigneeId } = state.filters
  const needle = search.trim().toLowerCase()

  return state.tasks.filter((task) => {
    if (needle && !task.title.toLowerCase().includes(needle)) {
      return false
    }
    if (status !== 'ALL' && task.status !== status) {
      return false
    }
    if (assigneeId === 'NONE') {
      return task.assigneeId === null
    }
    if (assigneeId !== 'ALL' && task.assigneeId !== assigneeId) {
      return false
    }
    return true
  })
}

export function selectTasksByStatus(state: TaskStore): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = {
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  }
  for (const task of selectFilteredTasks(state)) {
    groups[task.status].push(task)
  }
  return groups
}

export function selectCountByStatus(
  state: TaskStore,
): Record<TaskStatus, number> {
  const groups = selectTasksByStatus(state)
  return {
    TODO: groups.TODO.length,
    IN_PROGRESS: groups.IN_PROGRESS.length,
    DONE: groups.DONE.length,
  }
}

export function selectTaskById(id: string) {
  return (state: TaskStore): Task | null =>
    state.tasks.find((task) => task.id === id) ?? null
}

/** Vrai si les filtres excluent au moins une tâche : permet de distinguer « vide » de
 * « aucun résultat ». */
export function selectHasActiveFilters(state: TaskStore): boolean {
  return (
    state.filters.search.trim() !== '' ||
    state.filters.status !== 'ALL' ||
    state.filters.assigneeId !== 'ALL'
  )
}
