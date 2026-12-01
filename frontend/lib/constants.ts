import type { TaskPriority, TaskStatus } from '@kanban/shared'

/** Ordre d'affichage et libellés des colonnes. Ordre = ordre de progression. */
export const COLUMNS: ReadonlyArray<{
  status: TaskStatus
  label: string
  accent: string
}> = [
  { status: 'TODO', label: 'À faire', accent: 'border-t-status-todo' },
  { status: 'IN_PROGRESS', label: 'En cours', accent: 'border-t-status-in-progress' },
  { status: 'DONE', label: 'Terminé', accent: 'border-t-status-done' },
]

/**
 * Libellé **et** couleur par priorité : le badge porte toujours un texte, la couleur ne
 * fait que renforcer (accessibilité).
 */
export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; badge: string }
> = {
  LOW: {
    label: 'Basse',
    badge: 'bg-priority-low/10 text-priority-low ring-priority-low/20',
  },
  MEDIUM: {
    label: 'Moyenne',
    badge: 'bg-priority-medium/10 text-priority-medium ring-priority-medium/20',
  },
  HIGH: {
    label: 'Haute',
    badge: 'bg-priority-high/10 text-priority-high ring-priority-high/20',
  },
}

export const PRIORITY_OPTIONS: ReadonlyArray<{
  value: TaskPriority
  label: string
}> = (['LOW', 'MEDIUM', 'HIGH'] as const).map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}))

/** Ordre des colonnes, utilisé pour les boutons ← / →. */
export const STATUS_ORDER: ReadonlyArray<TaskStatus> = COLUMNS.map(
  (column) => column.status,
)
