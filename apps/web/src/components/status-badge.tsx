const statusStyles: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-slate-100 text-slate-700',
  suspended: 'bg-amber-100 text-amber-700',
}

export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.trim().toLowerCase()
  const badgeClassName =
    statusStyles[normalizedStatus] ?? 'bg-slate-100 text-slate-700'

  return (
    <span
      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${badgeClassName}`}
    >
      {status}
    </span>
  )
}
