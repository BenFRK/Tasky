'use client'

import { useEffect } from 'react'
import { selectTaskById, useTaskStore } from '@/store/taskStore'
import { TaskForm } from './TaskForm'

/** Une seule modale pour créer et modifier : le mode vient de `editingTaskId`. */
export function TaskModal() {
  const isOpen = useTaskStore((state) => state.modal.isOpen)
  const editingTaskId = useTaskStore((state) => state.modal.editingTaskId)
  const closeModal = useTaskStore((state) => state.closeModal)
  const task = useTaskStore(
    editingTaskId ? selectTaskById(editingTaskId) : () => null,
  )

  useEffect(() => {
    if (!isOpen) {
      return
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        closeModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, closeModal])

  if (!isOpen) {
    return null
  }

  const title = task ? 'Modifier la tâche' : 'Nouvelle tâche'

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal()
        }
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="task-modal-title"
            className="text-base font-semibold text-slate-900"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Fermer"
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            ✕
          </button>
        </div>

        {/* La `key` réinitialise les champs quand on passe d'une tâche à l'autre. */}
        <TaskForm key={task?.id ?? 'new'} task={task} />
      </div>
    </div>
  )
}
