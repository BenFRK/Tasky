import { PartialType } from '@nestjs/swagger'
import type { UpdateTaskInput } from '@kanban/shared'
import { CreateTaskDto } from './create-task.dto'

/**
 * Tous les champs deviennent optionnels : un `PATCH` peut ne porter que `status`,
 * ce qui sert au déplacement entre colonnes. Un `PATCH` vide est accepté et ne change rien.
 *
 * `PartialType` vient de `@nestjs/swagger` (et non de `@nestjs/mapped-types`) pour que les
 * champs restent documentés dans Swagger ; il conserve la validation de `CreateTaskDto`.
 */
export class UpdateTaskDto
  extends PartialType(CreateTaskDto)
  implements UpdateTaskInput {}
