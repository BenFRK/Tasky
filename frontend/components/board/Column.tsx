'use client'

import { useShallow } from 'zustand/react/shallow'
import type { TaskStatus } from '@kanban/shared'
import {
  selectFilteredTasks,
  selectHasActiveFilters,
  useTaskStore,
} from '@/store/taskStore'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { TaskCard } from './TaskCard'

type Props = {
  status: TaskStatus
  label: string
  accent: string
}

export function Column({ status, label, accent }: Props) {
  const tasks = useTaskStore(
    useShallow((state) =>
      selectFilteredTasks(state).filter((task) => task.status === status),
    ),
  )
  const isLoading = useTaskStore((state) => state.isLoading)
  const hasFilters = useTaskStore(selectHasActiveFilters)
  const resetFilters = useTaskStore((state) => state.resetFilters)

  return (
    <section
      aria-label={label}
      className={`flex min-h-[12rem] flex-col gap-3 rounded-xl border border-slate-200 border-t-4 bg-white p-4 shadow-sm ${accent}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
          {label}
        </h2>
        <span
          className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
          aria-label={`${tasks.length} tâche${tasks.length > 1 ? 's' : ''}`}
        >
          {tasks.length}
        </span>
      </div>

      {isLoading ? (
        <Spinner />
      ) : tasks.length === 0 ? (
        hasFilters ? (
          <EmptyState
            message="Aucune tâche ne correspond aux filtres."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-slate-600 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Réinitialiser
              </button>
            }
          />
        ) : (
          <EmptyState message="Aucune tâche dans cette colonne." />
        )
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </section>
  )
}
