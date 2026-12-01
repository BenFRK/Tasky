import type { TaskPriority } from '@kanban/shared'
import { PRIORITY_META } from '@/lib/constants'

type Props = {
  priority: TaskPriority
}

/** Badge de priorité : libellé texte obligatoire, la couleur ne fait que renforcer. */
export function Badge({ priority }: Props) {
  const meta = PRIORITY_META[priority]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}
