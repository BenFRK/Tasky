import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Task, User } from '@kanban/shared'
import * as api from '@/lib/api'
import { TaskCard } from '@/components/board/TaskCard'
import { useTaskStore } from '@/store/taskStore'

jest.mock('@/lib/api')

const mockedApi = api as jest.Mocked<typeof api>

const alice: User = {
  id: 'user-alice',
  name: 'Alice Martin',
  email: 'alice.martin@example.com',
  createdAt: '2026-12-01T10:00:00.000Z',
}

const task: Task = {
  id: 'task-1',
  title: 'Écrire les tests du service',
  description: 'Au moins trois cas : création, changement de statut, suppression.',
  status: 'TODO',
  priority: 'HIGH',
  assigneeId: alice.id,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
}

beforeEach(() => {
  jest.clearAllMocks()
  useTaskStore.setState({
    tasks: [task],
    users: [alice],
    isLoading: false,
    error: null,
    filters: { search: '', status: 'ALL', assigneeId: 'ALL' },
    modal: { isOpen: false, editingTaskId: null },
    pendingTaskIds: [],
  })
})

describe('TaskCard', () => {
  it('affiche le titre, la priorité et les initiales de l’assigné', () => {
    render(<TaskCard task={task} />)

    expect(screen.getByText(task.title)).toBeInTheDocument()
    expect(screen.getByText('Haute')).toBeInTheDocument()
    expect(screen.getByText('Alice Martin')).toBeInTheDocument()
  })

  it('ne propose pas d’aller plus à gauche qu’« À faire »', () => {
    render(<TaskCard task={task} />)

    expect(
      screen.getByRole('button', { name: /déjà dans la première colonne/i }),
    ).toBeDisabled()
    expect(screen.getByRole('button', { name: /vers En cours/i })).toBeEnabled()
  })

  it('déplace la tâche au clic sur → via le store', async () => {
    mockedApi.updateTask.mockResolvedValue({ ...task, status: 'IN_PROGRESS' })
    render(<TaskCard task={task} />)

    await userEvent.click(
      screen.getByRole('button', { name: /vers En cours/i }),
    )

    expect(mockedApi.updateTask).toHaveBeenCalledWith('task-1', {
      status: 'IN_PROGRESS',
    })
    expect(useTaskStore.getState().tasks[0]?.status).toBe('IN_PROGRESS')
  })
})
