type Props = {
  label?: string
}

export function Spinner({ label = 'Chargement…' }: Props) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500" role="status">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"
      />
      <span>{label}</span>
    </div>
  )
}
