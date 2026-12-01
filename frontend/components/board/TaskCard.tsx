'use client'

import { useState } from 'react'
import type { Task } from '@kanban/shared'
import { COLUMNS, STATUS_ORDER } from '@/lib/constants'
import { excerpt } from '@/lib/format'
import { cn } from '@/lib/cn'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useTaskStore } from '@/store/taskStore'
import { ConfirmDelete } from './ConfirmDelete'

type Props = {
  task: Task
}

function labelFor(status: string): string {
  return COLUMNS.find((column) => column.status === status)?.label ?? status
}

export function TaskCard({ task }: Props) {
  const moveTask = useTaskStore((state) => state.moveTask)
  const openModal = useTaskStore((state) => state.openModal)
  const deleteTask = useTaskStore((state) => state.deleteTask)
  const isPending = useTaskStore((state) =>
    state.pendingTaskIds.includes(task.id),
  )
  const assigneeName = useTaskStore(
    (state) =>
      state.users.find((user) => user.id === task.assigneeId)?.name ?? null,
  )

  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const index = STATUS_ORDER.indexOf(task.status)
  const previousStatus = index > 0 ? STATUS_ORDER[index - 1] : undefined
  const nextStatus =
    index >= 0 && index < STATUS_ORDER.length - 1
      ? STATUS_ORDER[index + 1]
      : undefined

  const description = excerpt(task.description)

  async function handleDelete(): Promise<void> {
    setIsDeleting(true)
    await deleteTask(task.id)
    setIsDeleting(false)
    setIsConfirming(false)
  }

  return (
    <article
      className={cn(
        'group rounded-lg border border-slate-200 bg-white p-3 shadow-sm',
        isPending && 'opacity-60',
      )}
      aria-busy={isPending}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-snug text-slate-900">
          {task.title}
        </h3>
        <Badge priority={task.priority} />
      </div>

      {description ? (
        <p className="mt-1 line-clamp-2 text-xs text-slate-600">{description}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        {assigneeName ? (
          <span
            className="flex min-w-0 flex-1 basis-0 items-center gap-1.5 text-xs text-slate-600"
            title={assigneeName}
          >
            <Avatar name={assigneeName} />
            <span className="min-w-0 truncate">{assigneeName}</span>
          </span>
        ) : (
          <span className="min-w-0 flex-1 basis-0 text-xs italic text-slate-400">
            Non assigné
          </span>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <Button
            variant="ghost"
            className="h-7 w-7 px-0 text-base"
            aria-label={
              previousStatus
                ? `Déplacer « ${task.title} » vers ${labelFor(previousStatus)}`
                : `« ${task.title} » est déjà dans la première colonne`
            }
            disabled={!previousStatus || isPending}
            onClick={() => {
              if (previousStatus) {
                void moveTask(task.id, previousStatus)
              }
            }}
          >
            ←
          </Button>
          <Button
            variant="ghost"
            className="h-7 w-7 px-0 text-base"
            aria-label={
              nextStatus
                ? `Déplacer « ${task.title} » vers ${labelFor(nextStatus)}`
                : `« ${task.title} » est déjà dans la dernière colonne`
            }
            disabled={!nextStatus || isPending}
            onClick={() => {
              if (nextStatus) {
                void moveTask(task.id, nextStatus)
              }
            }}
          >
            →
          </Button>
          <Button
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={() => openModal(task.id)}
          >
            Modifier
          </Button>
          <Button
            variant="ghost"
            className="h-7 px-2 text-xs text-red-700 hover:bg-red-50"
            onClick={() => setIsConfirming(true)}
          >
            Supprimer
          </Button>
        </div>
      </div>

      {isConfirming ? (
        <ConfirmDelete
          taskTitle={task.title}
          isDeleting={isDeleting}
          onCancel={() => setIsConfirming(false)}
          onConfirm={() => void handleDelete()}
        />
      ) : null}
    </article>
  )
}
