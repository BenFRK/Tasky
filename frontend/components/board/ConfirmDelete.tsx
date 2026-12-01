'use client'

import { Button } from '@/components/ui/Button'

type Props = {
  taskTitle: string
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

/** Confirmation explicite : la suppression est irréversible côté API. */
export function ConfirmDelete({
  taskTitle,
  isDeleting,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <h2
          id="confirm-delete-title"
          className="text-base font-semibold text-slate-900"
        >
          Supprimer cette tâche ?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          « {taskTitle} » sera définitivement supprimée.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Annuler
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Suppression…' : 'Supprimer'}
          </Button>
        </div>
      </div>
    </div>
  )
}
