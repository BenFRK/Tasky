import { PartialType } from '@nestjs/mapped-types'
import type { UpdateTaskInput } from '@kanban/shared'
import { CreateTaskDto } from './create-task.dto'

/**
 * Tous les champs deviennent optionnels : un `PATCH` peut ne porter que `status`,
 * ce qui sert au déplacement entre colonnes. Un `PATCH` vide est accepté et ne change rien.
 */
export class UpdateTaskDto
  extends PartialType(CreateTaskDto)
  implements UpdateTaskInput {}
