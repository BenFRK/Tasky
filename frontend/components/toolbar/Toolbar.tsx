'use client'

import { selectHasActiveFilters, useTaskStore } from '@/store/taskStore'
import { Button } from '@/components/ui/Button'

export function Toolbar() {
  const filters = useTaskStore((state) => state.filters)
  const users = useTaskStore((state) => state.users)
  const setFilters = useTaskStore((state) => state.setFilters)
  const resetFilters = useTaskStore((state) => state.resetFilters)
  const openModal = useTaskStore((state) => state.openModal)

  const hasFilters = useTaskStore(selectHasActiveFilters)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
      <input
        type="search"
        value={filters.search}
        onChange={(event) => setFilters({ search: event.target.value })}
        placeholder="Rechercher une tâche…"
        aria-label="Rechercher une tâche par titre"
        className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus-visible:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 sm:max-w-xs"
      />

      <select
        value={filters.assigneeId}
        onChange={(event) => setFilters({ assigneeId: event.target.value })}
        aria-label="Filtrer par personne assignée"
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus-visible:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
      >
        <option value="ALL">Toutes les personnes</option>
        <option value="NONE">Non assignées</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2 sm:ml-auto">
        {hasFilters ? (
          <Button variant="ghost" onClick={resetFilters}>
            Réinitialiser
          </Button>
        ) : null}
        <Button variant="primary" onClick={() => openModal()}>
          Nouvelle tâche
        </Button>
      </div>
    </div>
  )
}
