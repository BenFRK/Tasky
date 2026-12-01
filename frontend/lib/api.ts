import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  UpdateTaskInput,
  User,
} from '@kanban/shared'

/** Seul module qui parle HTTP : le store l'appelle, les composants jamais. */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
      cache: 'no-store',
    })
  } catch {
    // `fetch` ne rejette que sur erreur réseau : l'API n'écoute pas.
    throw new Error(
      `L'API est injoignable (${API_URL}). Vérifiez qu'elle est démarrée.`,
    )
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  // `204 No Content` (DELETE) n'a pas de corps à lire.
  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

/** Traduit une erreur Nest (`message` chaîne ou tableau) en phrase affichable. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] }
    if (Array.isArray(body.message)) {
      return body.message.join(' · ')
    }
    if (body.message) {
      return body.message
    }
  } catch {
    // Corps non JSON : on garde le message générique.
  }
  return `Requête refusée (${response.status}).`
}

export function getTasks(filters: TaskFilters = {}): Promise<Task[]> {
  const params = new URLSearchParams()
  if (filters.search) params.set('search', filters.search)
  if (filters.status) params.set('status', filters.status)
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId)

  const query = params.toString()
  return request<Task[]>(`/tasks${query ? `?${query}` : ''}`)
}

export function getUsers(): Promise<User[]> {
  return request<User[]>('/users')
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateTask(id: string, patch: UpdateTaskInput): Promise<Task> {
  return request<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export function deleteTask(id: string): Promise<void> {
  return request<void>(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
