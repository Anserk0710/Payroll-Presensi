// Mengimpor AppShell.
import { AppShell } from '../components/app-shell'

// Mengimpor RoleBadge dan auth hook.
import { RoleBadge } from '../components/role-badge'
import { useAuth } from '../auth/auth-context'

// Halaman dashboard Phase 1.
export function DashboardPage() {
  // Ambil user aktif dari auth context.
  const { user } = useAuth()

  // Render dashboard.
  return (
    <AppShell>
      <div className="grid gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Phase 1 Dashboard</h2>
          <p className="mt-2 text-sm text-slate-500">
            Ini adalah dashboard fondasi auth, RBAC, policy, dan organization.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">Current Session</h3>

          <div className="mt-4 grid gap-2 text-sm">
            <p>
              <span className="font-medium">Nama:</span> {user?.fullName}
            </p>
            <p>
              <span className="font-medium">Email:</span> {user?.email}
            </p>
            <p>
              <span className="font-medium">Status:</span> {user?.status}
            </p>
            <p>
              <span className="font-medium">Policy:</span>{' '}
              {user?.policyGroup?.name ?? '-'}
            </p>
            <p>
              <span className="font-medium">Branch:</span>{' '}
              {user?.branch?.name ?? '-'}
            </p>
            <p>
              <span className="font-medium">Department:</span>{' '}
              {user?.department?.name ?? '-'}
            </p>
            <p>
              <span className="font-medium">Team:</span> {user?.team?.name ?? '-'}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {user?.roleCodes.map((role) => (
              <RoleBadge key={role} role={role} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  )
}