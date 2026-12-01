import type { TaskPriority } from '@kanban/shared'

/** Mêmes limites que le backend (`create-task.dto.ts`) : le client ne laisse rien passer
 * que l'API refuserait. */
export const TITLE_MAX = 120
export const DESCRIPTION_MAX = 2000

export type TaskFormValues = {
  title: string
  description: string
  priority: TaskPriority
  assigneeId: string | null
}

export type TaskFormErrors = {
  title?: string
  description?: string
}

/** Fonction pure : testable sans DOM, utilisée par `TaskForm`. */
export function validateTaskForm(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Le titre est obligatoire.'
  } else if (title.length > TITLE_MAX) {
    errors.title = `Le titre ne peut pas dépasser ${TITLE_MAX} caractères.`
  }

  const description = values.description.trim()
  if (description.length > DESCRIPTION_MAX) {
    errors.description = `La description ne peut pas dépasser ${DESCRIPTION_MAX} caractères.`
  }

  return errors
}

export function hasErrors(errors: TaskFormErrors): boolean {
  return Object.keys(errors).length > 0
}
