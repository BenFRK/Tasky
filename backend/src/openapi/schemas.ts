import type { Task as KanbanTask, User as KanbanUser } from '@kanban/shared'
import { ApiProperty } from '@nestjs/swagger'
import { TaskPriority, TaskStatus } from '@prisma/client'

/**
 * Schémas **de documentation uniquement** : ils décrivent dans Swagger ce que l'API renvoie
 * réellement. `implements` les types partagés force la présence de chaque champ ; les dates
 * sont des chaînes ISO dans la réponse HTTP, d'où le type `string` ici alors que Prisma
 * expose des `Date`.
 */
export class TaskResponse implements KanbanTask {
  @ApiProperty({ example: 'clx1a2b3c4d5e6f7g8h9i0j' })
  id!: string

  @ApiProperty({ example: 'Brancher le store Zustand sur l’API' })
  title!: string

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Charger les tâches au montage, sans double appel en StrictMode.',
  })
  description!: string | null

  @ApiProperty({ enum: Object.values(TaskStatus), enumName: 'TaskStatus' })
  status!: KanbanTask['status']

  @ApiProperty({ enum: Object.values(TaskPriority), enumName: 'TaskPriority' })
  priority!: KanbanTask['priority']

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'user-alice',
    description: '`null` quand la tâche n’est assignée à personne.',
  })
  assigneeId!: string | null

  @ApiProperty({ format: 'date-time', example: '2026-12-01T18:14:00.000Z' })
  createdAt!: string

  @ApiProperty({ format: 'date-time', example: '2026-12-01T18:14:00.000Z' })
  updatedAt!: string
}

export class UserResponse implements KanbanUser {
  @ApiProperty({ example: 'user-alice' })
  id!: string

  @ApiProperty({ example: 'Alice Bernard' })
  name!: string

  @ApiProperty({ example: 'alice@example.com' })
  email!: string

  @ApiProperty({ format: 'date-time', example: '2026-12-01T18:14:00.000Z' })
  createdAt!: string
}

export class HealthResponse {
  @ApiProperty({ example: 'ok' })
  status!: string
}
