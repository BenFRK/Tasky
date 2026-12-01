import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma, Task } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTaskDto } from './dto/create-task.dto'
import { ListTasksQueryDto } from './dto/list-tasks-query.dto'
import { UpdateTaskDto } from './dto/update-task.dto'

/** Toute la logique métier des tâches. Le contrôleur ne fait que traduire HTTP. */
@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: ListTasksQueryDto): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: this.buildWhere(query),
      // Les plus récentes d'abord : une tâche créée apparaît en tête de sa colonne.
      orderBy: { createdAt: 'desc' },
    })
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({ where: { id } })
    if (!task) {
      throw new NotFoundException(`Task with id "${id}" not found`)
    }
    return task
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    await this.assertAssigneeExists(dto.assigneeId)
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        status: dto.status,
        priority: dto.priority,
        assigneeId: dto.assigneeId ?? null,
      },
    })
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    await this.findOne(id)
    await this.assertAssigneeExists(dto.assigneeId)

    const data: Prisma.TaskUpdateInput = {}
    if (dto.title !== undefined) data.title = dto.title
    if (dto.description !== undefined) data.description = dto.description
    if (dto.status !== undefined) data.status = dto.status
    if (dto.priority !== undefined) data.priority = dto.priority
    if (dto.assigneeId !== undefined) {
      // `undefined` = champ absent ; `null` = désassigner. Distinction portée par la connexion.
      data.assignee =
        dto.assigneeId === null
          ? { disconnect: true }
          : { connect: { id: dto.assigneeId } }
    }

    return this.prisma.task.update({ where: { id }, data })
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id)
    await this.prisma.task.delete({ where: { id } })
  }

  private buildWhere(query: ListTasksQueryDto): Prisma.TaskWhereInput {
    const where: Prisma.TaskWhereInput = {}

    if (query.status) {
      where.status = query.status
    }

    if (query.assigneeId !== undefined) {
      where.assigneeId = query.assigneeId === 'none' ? null : query.assigneeId
    }

    // SQLite : `contains` est insensible à la casse en ASCII uniquement (limite documentée).
    if (query.search) {
      where.title = { contains: query.search }
    }

    return where
  }

  private async assertAssigneeExists(
    assigneeId: string | null | undefined,
  ): Promise<void> {
    if (!assigneeId) {
      return
    }
    const user = await this.prisma.user.findUnique({ where: { id: assigneeId } })
    if (!user) {
      throw new NotFoundException(`User with id "${assigneeId}" not found`)
    }
  }
}
