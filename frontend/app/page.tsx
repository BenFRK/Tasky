'use client'

import { useEffect, useRef } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { COLUMNS } from '@/lib/constants'
import {
  selectCountByStatus,
  selectFilteredTasks,
  useTaskStore,
} from '@/store/taskStore'

/**
 * Page unique. Elle ne fait qu'amorcer le store une seule fois puis composer le board :
 * les cartes, la toolbar et la modale arrivent aux étapes suivantes.
 */
export default function Page() {
  const fetchTasks = useTaskStore((state) => state.fetchTasks)
  const isLoading = useTaskStore((state) => state.isLoading)
  const error = useTaskStore((state) => state.error)
  const counts = useTaskStore(useShallow(selectCountByStatus))
  const visibleTasks = useTaskStore(
    (state) => selectFilteredTasks(state).length,
  )

  // Un seul chargement au montage. Le ref évite le double appel du StrictMode en dev.
  const hasBooted = useRef(false)
  useEffect(() => {
    if (hasBooted.current) {
      return
    }
    hasBooted.current = true
    void fetchTasks()
  }, [fetchTasks])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasky</h1>
          <p className="text-sm text-slate-600">
            Tableau de tâches — {visibleTasks} tâche
            {visibleTasks > 1 ? 's' : ''} affichée{visibleTasks > 1 ? 's' : ''}
          </p>
        </div>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
          Interface en construction
        </span>
      </header>

      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchTasks()}
            className="rounded-md border border-red-300 bg-white px-3 py-1 font-medium text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Réessayer
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((column) => (
          <section
            key={column.status}
            aria-label={column.label}
            className={`rounded-xl border border-slate-200 border-t-4 bg-white p-4 shadow-sm ${column.accent}`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                {column.label}
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {counts[column.status]}
              </span>
            </div>
            {isLoading ? (
              <p className="text-sm text-slate-500">Chargement…</p>
            ) : counts[column.status] === 0 ? (
              <p className="text-sm text-slate-400">Aucune tâche</p>
            ) : (
              <p className="text-sm text-slate-500">Cartes à venir.</p>
            )}
          </section>
        ))}
      </div>
    </main>
  )
}
