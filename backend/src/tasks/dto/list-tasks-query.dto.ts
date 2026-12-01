import { IsEnum, IsOptional, IsString } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import type { TaskFilters } from '@kanban/shared'
import { TaskStatus } from '@prisma/client'

/**
 * Query params de `GET /tasks`, combinables.
 * `assigneeId=none` cible les tâches non assignées (voir `agents/api.md`).
 */
export class ListTasksQueryDto implements TaskFilters {
  @ApiPropertyOptional({
    example: 'zustand',
    description: 'Recherche insensible à la casse sur le titre.',
  })
  @IsOptional()
  @IsString()
  search?: string

  @ApiPropertyOptional({ enum: Object.values(TaskStatus), enumName: 'TaskStatus' })
  @IsOptional()
  @IsEnum(TaskStatus, { message: 'status must be TODO, IN_PROGRESS or DONE' })
  status?: TaskStatus

  @ApiPropertyOptional({
    example: 'user-alice',
    description:
      'Identifiant d’un utilisateur, ou `none` pour les tâches non assignées.',
  })
  @IsOptional()
  @IsString()
  assigneeId?: string
}
