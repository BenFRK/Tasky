import { Transform } from 'class-transformer'
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator'
import type { CreateTaskInput } from '@kanban/shared'
import { TaskPriority, TaskStatus } from '@prisma/client'

/**
 * `implements CreateTaskInput` : toute divergence avec le contrat partagé casse la
 * compilation, donc l'API et le front ne peuvent pas dériver en silence.
 */
export class CreateTaskDto implements CreateTaskInput {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'title must be a string' })
  @Length(1, 120, { message: 'title must be between 1 and 120 characters' })
  title!: string

  // `@IsOptional()` laisse passer `null` : le front peut vider la description.
  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @MaxLength(2000, { message: 'description must be at most 2000 characters' })
  description?: string | null

  @IsOptional()
  @IsEnum(TaskStatus, { message: 'status must be TODO, IN_PROGRESS or DONE' })
  status?: TaskStatus

  @IsOptional()
  @IsEnum(TaskPriority, { message: 'priority must be LOW, MEDIUM or HIGH' })
  priority?: TaskPriority

  // `null` explicite = désassigner la tâche.
  @IsOptional()
  @IsString({ message: 'assigneeId must be a string or null' })
  assigneeId?: string | null
}
