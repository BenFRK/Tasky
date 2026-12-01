import { NotFoundException } from '@nestjs/common'
import { Task, TaskPriority, TaskStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { TasksService } from './tasks.service'

/** Prisma est mocké : ces tests ne touchent jamais la base (voir agents/testing.md). */
type PrismaMock = {
  task: {
    findMany: jest.Mock
    findUnique: jest.Mock
    create: jest.Mock
    update: jest.Mock
    delete: jest.Mock
  }
  user: { findUnique: jest.Mock }
}

function createPrismaMock(): PrismaMock {
  return {
    task: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    user: { findUnique: jest.fn() },
  }
}

const baseTask: Task = {
  id: 'task-1',
  title: 'Rapport',
  description: null,
  status: TaskStatus.TODO,
  priority: TaskPriority.MEDIUM,
  assigneeId: null,
  createdAt: new Date('2026-12-01T10:00:00.000Z'),
  updatedAt: new Date('2026-12-01T10:00:00.000Z'),
}

describe('TasksService', () => {
  let prisma: PrismaMock
  let service: TasksService

  beforeEach(() => {
    prisma = createPrismaMock()
    service = new TasksService(prisma as unknown as PrismaService)
  })

  it('create transmet le DTO et laisse Prisma appliquer les valeurs par défaut', async () => {
    // Simule les valeurs par défaut du schéma : les champs `undefined` sont ignorés
    // par la base, qui applique alors TODO et MEDIUM.
    prisma.task.create.mockImplementation(({ data }: { data: Partial<Task> }) => {
      const fournis = Object.fromEntries(
        Object.entries(data).filter(([, valeur]) => valeur !== undefined),
      )
      return Promise.resolve({ ...baseTask, ...fournis })
    })

    const created = await service.create({ title: 'Rapport' })

    expect(prisma.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Rapport',
        description: null,
        status: undefined,
        priority: undefined,
        assigneeId: null,
      },
    })
    expect(created.status).toBe(TaskStatus.TODO)
    expect(created.priority).toBe(TaskPriority.MEDIUM)
  })

  it('findAll combine statut, assigné et recherche dans un seul where', async () => {
    prisma.task.findMany.mockResolvedValue([])

    await service.findAll({
      status: TaskStatus.IN_PROGRESS,
      assigneeId: 'user-alice',
      search: 'rap',
    })

    expect(prisma.task.findMany).toHaveBeenCalledWith({
      where: {
        status: TaskStatus.IN_PROGRESS,
        assigneeId: 'user-alice',
        title: { contains: 'rap' },
      },
      orderBy: { createdAt: 'desc' },
    })
  })

  it('findAll traduit assigneeId=none en assigneeId null', async () => {
    prisma.task.findMany.mockResolvedValue([])

    await service.findAll({ assigneeId: 'none' })

    expect(prisma.task.findMany).toHaveBeenCalledWith({
      where: { assigneeId: null },
      orderBy: { createdAt: 'desc' },
    })
  })

  it('update lève NotFoundException quand la tâche n’existe pas', async () => {
    prisma.task.findUnique.mockResolvedValue(null)

    await expect(
      service.update('inexistant', { status: TaskStatus.DONE }),
    ).rejects.toBeInstanceOf(NotFoundException)
    expect(prisma.task.update).not.toHaveBeenCalled()
  })

  it('remove lève NotFoundException et ne supprime rien quand la tâche n’existe pas', async () => {
    prisma.task.findUnique.mockResolvedValue(null)

    await expect(service.remove('inexistant')).rejects.toBeInstanceOf(
      NotFoundException,
    )
    expect(prisma.task.delete).not.toHaveBeenCalled()
  })
})
