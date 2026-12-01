import type { Task, User } from '@kanban/shared'
import * as api from '@/lib/api'
import { selectFilteredTasks, useTaskStore } from '@/store/taskStore'

// Aucun appel réseau réel : `lib/api.ts` est entièrement mocké.
jest.mock('@/lib/api')

const mockedApi = api as jest.Mocked<typeof api>

const alice: User = {
  id: 'user-alice',
  name: 'Alice Martin',
  email: 'alice.martin@example.com',
  createdAt: '2026-12-01T10:00:00.000Z',
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Rédiger le README',
    description: null,
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

beforeEach(() => {
  jest.clearAllMocks()
  useTaskStore.setState({
    tasks: [],
    users: [],
    isLoading: false,
    error: null,
    filters: { search: '', status: 'ALL', assigneeId: 'ALL' },
    modal: { isOpen: false, editingTaskId: null },
    pendingTaskIds: [],
  })
})

describe('fetchTasks', () => {
  it('remplit les tâches et les utilisateurs', async () => {
    mockedApi.getTasks.mockResolvedValue([makeTask(), makeTask({ id: 'task-2' })])
    mockedApi.getUsers.mockResolvedValue([alice])

    await useTaskStore.getState().fetchTasks()

    const state = useTaskStore.getState()
    expect(state.tasks).toHaveLength(2)
    expect(state.users).toEqual([alice])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('pose `error` et sort du chargement si l’API échoue', async () => {
    mockedApi.getTasks.mockRejectedValue(new Error('API injoignable'))
    mockedApi.getUsers.mockResolvedValue([alice])

    await useTaskStore.getState().fetchTasks()

    expect(useTaskStore.getState().isLoading).toBe(false)
    expect(useTaskStore.getState().error).toBe('API injoignable')
  })
})

describe('moveTask', () => {
  it('met à jour immédiatement puis revient en arrière si l’API échoue', async () => {
    useTaskStore.setState({ tasks: [makeTask()] })
    mockedApi.updateTask.mockRejectedValue(new Error('API HS'))

    const inFlight = useTaskStore.getState().moveTask('task-1', 'IN_PROGRESS')

    // Optimisme : l'état change avant même que la requête soit résolue.
    expect(useTaskStore.getState().tasks[0]?.status).toBe('IN_PROGRESS')
    expect(useTaskStore.getState().pendingTaskIds).toContain('task-1')

    await inFlight

    // Rollback complet.
    expect(useTaskStore.getState().tasks[0]?.status).toBe('TODO')
    expect(useTaskStore.getState().pendingTaskIds).not.toContain('task-1')
    expect(useTaskStore.getState().error).toBe('API HS')
  })

  it('remplace la tâche par la version renvoyée par l’API en cas de succès', async () => {
    useTaskStore.setState({ tasks: [makeTask()] })
    mockedApi.updateTask.mockResolvedValue(makeTask({ status: 'DONE' }))

    await useTaskStore.getState().moveTask('task-1', 'DONE')

    expect(useTaskStore.getState().tasks[0]?.status).toBe('DONE')
    expect(useTaskStore.getState().pendingTaskIds).toHaveLength(0)
  })
})

describe('selectFilteredTasks', () => {
  it('combine recherche, statut et personne assignée sans stocker de copie', () => {
    useTaskStore.setState({
      tasks: [
        makeTask({ id: 'a', title: 'Rédiger le README', status: 'TODO' }),
        makeTask({
          id: 'b',
          title: 'Écrire les tests du store',
          status: 'DONE',
          assigneeId: alice.id,
        }),
        makeTask({ id: 'c', title: 'Relire la doc', status: 'DONE' }),
      ],
      filters: { search: 'rel', status: 'DONE', assigneeId: 'NONE' },
    })

    const state = useTaskStore.getState()
    const filtered = selectFilteredTasks(state)

    expect(filtered.map((task) => task.id)).toEqual(['c'])
    expect(state.tasks).toHaveLength(3) // le store garde la liste complète
  })
})
