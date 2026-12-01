'use client'

import { COLUMNS } from '@/lib/constants'
import { Column } from './Column'

/** Grille des trois colonnes. Aucun accès direct à l'API : tout passe par le store. */
export function Board() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((column) => (
        <Column
          key={column.status}
          status={column.status}
          label={column.label}
          accent={column.accent}
        />
      ))}
    </div>
  )
}
