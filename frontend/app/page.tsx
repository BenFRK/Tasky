'use client'

import { useEffect, useRef } from 'react'
import { Board } from '@/components/board/Board'
import { TaskModal } from '@/components/board/TaskModal'
import { Toolbar } from '@/components/toolbar/Toolbar'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useTaskStore } from '@/store/taskStore'

/**
 * Page unique. Elle amorce le store une seule fois puis compose le board ; toute la
 * logique d'état vit dans `store/taskStore.ts`.
 */
export default function Page() {
  const fetchTasks = useTaskStore((state) => state.fetchTasks)
  const error = useTaskStore((state) => state.error)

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
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Tasky</h1>
        <p className="text-sm text-slate-600">
          Créer, assigner et déplacer les tâches entre les trois colonnes.
        </p>
      </header>

      {error ? (
        <ErrorBanner message={error} onRetry={() => void fetchTasks()} />
      ) : null}

      <Toolbar />
      <Board />
      <TaskModal />
    </main>
  )
}
