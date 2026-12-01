import { Transform } from 'class-transformer'
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import type { CreateTaskInput } from '@kanban/shared'
import { TaskPriority, TaskStatus } from '@prisma/client'

/**
 * `implements CreateTaskInput` : toute divergence avec le contrat partagé casse la
 * compilation, donc l'API et le front ne peuvent pas dériver en silence.
 *
 * Les `@ApiProperty*` alimentent Swagger et ne changent rien à la validation.
 */
export class CreateTaskDto implements CreateTaskInput {
  @ApiProperty({
    example: 'Relire la documentation',
    maxLength: 120,
    description: 'Obligatoire, 1 à 120 caractères, espaces de bord retirés.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'title must be a string' })
  @Length(1, 120, { message: 'title must be between 1 and 120 characters' })
  title!: string

  // `@IsOptional()` laisse passer `null` : le front peut vider la description.
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 2000,
    example: 'Vérifier les codes HTTP et les messages d’erreur.',
  })
  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @MaxLength(2000, { message: 'description must be at most 2000 characters' })
  description?: string | null

  @ApiPropertyOptional({
    enum: Object.values(TaskStatus),
    enumName: 'TaskStatus',
    default: TaskStatus.TODO,
    description: 'Colonne d’accueil de la tâche.',
  })
  @IsOptional()
  @IsEnum(TaskStatus, { message: 'status must be TODO, IN_PROGRESS or DONE' })
  status?: TaskStatus

  @ApiPropertyOptional({
    enum: Object.values(TaskPriority),
    enumName: 'TaskPriority',
    default: TaskPriority.MEDIUM,
  })
  @IsOptional()
  @IsEnum(TaskPriority, { message: 'priority must be LOW, MEDIUM or HIGH' })
  priority?: TaskPriority

  // `null` explicite = désassigner la tâche.
  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'user-alice',
    description: 'Identifiant d’un utilisateur existant, ou `null` pour ne personne.',
  })
  @IsOptional()
  @IsString({ message: 'assigneeId must be a string or null' })
  assigneeId?: string | null
}
