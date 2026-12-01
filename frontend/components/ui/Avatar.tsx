import { initials } from '@/lib/format'

type Props = {
  name: string
  className?: string
}

/** Pastille d'initiales — remplace un avatar image, sans dépendance ni fichier à charger. */
export function Avatar({ name, className = '' }: Props) {
  return (
    <span
      title={name}
      aria-label={name}
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold uppercase text-slate-700 ${className}`}
    >
      {initials(name)}
    </span>
  )
}
