// Komponen badge role.
export function RoleBadge({ role }: { role: string }) {
  // Render badge role sederhana.
  return (
    <span className="inline-flex rounded-full bg-slate-900 px-2 py-1 text-xs font-medium text-white">
      {role}
    </span>
  )
}