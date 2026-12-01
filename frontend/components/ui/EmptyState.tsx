import type { ReactNode } from 'react'

type Props = {
  message: string
  action?: ReactNode
}

export function EmptyState({ message, action }: Props) {
  return (
    <div className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-sm text-slate-400">
      <p>{message}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
