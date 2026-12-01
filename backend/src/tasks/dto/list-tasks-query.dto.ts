import { IsEnum, IsOptional, IsString } from 'class-validator'
import type { TaskFilters } from '@kanban/shared'
import { TaskStatus } from '@prisma/client'

/**
 * Query params de `GET /tasks`, combinables.
 * `assigneeId=none` cible les tâches non assignées (voir `agents/api.md`).
 */
export class ListTasksQueryDto implements TaskFilters {
  @IsOptional()
  @IsString()
  search?: string

  @IsOptional()
  @IsEnum(TaskStatus, { message: 'status must be TODO, IN_PROGRESS or DONE' })
  status?: TaskStatus

  @IsOptional()
  @IsString()
  assigneeId?: string
}
