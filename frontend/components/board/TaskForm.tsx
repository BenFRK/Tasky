'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Task } from '@kanban/shared'
import { PRIORITY_OPTIONS } from '@/lib/constants'
import {
  hasErrors,
  validateTaskForm,
  type TaskFormErrors,
  type TaskFormValues,
} from '@/lib/validate'
import { useTaskStore } from '@/store/taskStore'
import { Button } from '@/components/ui/Button'

type Props = {
  /** `null` = création. */
  task: Task | null
}

const inputClass =
  'w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus-visible:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300'

export function TaskForm({ task }: Props) {
  const users = useTaskStore((state) => state.users)
  const addTask = useTaskStore((state) => state.addTask)
  const updateTask = useTaskStore((state) => state.updateTask)
  const closeModal = useTaskStore((state) => state.closeModal)

  const [values, setValues] = useState<TaskFormValues>(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? 'MEDIUM',
    assigneeId: task?.assigneeId ?? null,
  }))
  const [errors, setErrors] = useState<TaskFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()

    const nextErrors = validateTaskForm(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) {
      return
    }

    const description = values.description.trim()
    const payload = {
      title: values.title.trim(),
      description: description === '' ? null : description,
      priority: values.priority,
      assigneeId: values.assigneeId,
    }

    setIsSubmitting(true)
    setSubmitError(null)
    try {
      if (task) {
        await updateTask(task.id, payload)
      } else {
        await addTask(payload)
      }
      closeModal()
    } catch (error) {
      // Le store a déjà posé son `error` global ; on garde en plus la modale ouverte.
      setSubmitError(
        error instanceof Error ? error.message : 'Une erreur est survenue.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
      <div>
        <label
          htmlFor="task-title"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Titre
        </label>
        <input
          id="task-title"
          type="text"
          autoFocus
          maxLength={120}
          value={values.title}
          onChange={(event) =>
            setValues((previous) => ({ ...previous, title: event.target.value }))
          }
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className={inputClass}
        />
        {errors.title ? (
          <p id="task-title-error" className="mt-1 text-xs text-red-700">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="task-description"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Description <span className="font-normal text-slate-500">(optionnelle)</span>
        </label>
        <textarea
          id="task-description"
          rows={3}
          value={values.description}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              description: event.target.value,
            }))
          }
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? 'task-description-error' : undefined
          }
          className={inputClass}
        />
        {errors.description ? (
          <p id="task-description-error" className="mt-1 text-xs text-red-700">
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label
            htmlFor="task-priority"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Priorité
          </label>
          <select
            id="task-priority"
            value={values.priority}
            onChange={(event) =>
              setValues((previous) => ({
                ...previous,
                priority: event.target.value as TaskFormValues['priority'],
              }))
            }
            className={inputClass}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label
            htmlFor="task-assignee"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Assigné à
          </label>
          <select
            id="task-assignee"
            value={values.assigneeId ?? ''}
            onChange={(event) =>
              setValues((previous) => ({
                ...previous,
                assigneeId: event.target.value === '' ? null : event.target.value,
              }))
            }
            className={inputClass}
          >
            <option value="">Personne</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {submitError ? (
        <p role="alert" className="text-sm text-red-700">
          {submitError}
        </p>
      ) : null}

      <div className="flex justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={closeModal}
          disabled={isSubmitting}
        >
          Annuler
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting
            ? 'Enregistrement…'
            : task
              ? 'Enregistrer'
              : 'Créer la tâche'}
        </Button>
      </div>
    </form>
  )
}
