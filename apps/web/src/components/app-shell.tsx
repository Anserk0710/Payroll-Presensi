// Mengimpor NavLink untuk navigasi aktif.
import { NavLink } from 'react-router-dom'

// Mengimpor auth hook.
import { useAuth } from '../auth/auth-context'

// Layout utama aplikasi setelah login.
export function AppShell({ children }: { children: React.ReactNode }) {
  // Ambil user dan logout dari auth context.
  const { user, logout, hasPermission } = useAuth()

  // Daftar menu navigasi.
  const navItems = [
    { to: '/', label: 'Dashboard', show: true },
    {
      to: '/admin/users',
      label: 'Users',
      show: hasPermission(['users.read']),
    },
    {
      to: '/admin/policy-groups',
      label: 'Policy Groups',
      show: hasPermission(['policy-groups.read']),
    },
    {
      to: '/admin/organization',
      label: 'Organization',
      show: hasPermission(['organization.read']),
    },
  ]

  // Render app shell.
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header utama aplikasi. */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-4">
          <div>
            <h1 className="text-lg font-bold">Attendance Payroll Platform</h1>
            <p className="text-sm text-slate-500">Phase 1 Foundation</p>
          </div>

          {/* Navigation utama aplikasi. */}
          <nav className="ml-auto flex items-center gap-4 text-sm">
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive
                      ? 'font-semibold text-slate-900'
                      : 'text-slate-500 hover:text-slate-900'
                  }
                >
                  {item.label}
                </NavLink>
              ))}

            {/* Area ringkasan user aktif. */}
            <div className="ml-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-xs text-slate-500">Signed in as</p>
              <p className="text-sm font-medium">{user?.fullName}</p>
            </div>

            {/* Tombol logout. */}
            <button
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white"
              onClick={() => void logout()}
              type="button"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Area konten halaman. */}
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  )
}