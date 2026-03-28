// Mengimpor Navigate untuk redirect route.
import { Navigate } from 'react-router-dom'

// Mengimpor auth hook.
import { useAuth } from './auth-context'

// Protected route untuk cek login dan akses.
export function ProtectedRoute({
  children,
  requiredRoles,
  requiredPermissions,
}: {
  children: React.ReactNode
  requiredRoles?: string[]
  requiredPermissions?: string[]
}) {
  // Ambil auth state dari context.
  const { user, isReady, hasPermission, hasRole } = useAuth()

  // Saat bootstrap auth belum selesai, tampilkan loading sederhana.
  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-600">
        Memuat session...
      </div>
    )
  }

  // Jika user belum login, redirect ke halaman login.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Jika route minta role tertentu dan user tidak punya, redirect.
  if (requiredRoles && !hasRole(requiredRoles)) {
    return <Navigate to="/access-denied" replace />
  }

  // Jika route minta permission tertentu dan user tidak punya, redirect.
  if (requiredPermissions && !hasPermission(requiredPermissions)) {
    return <Navigate to="/access-denied" replace />
  }

  // Jika semua lolos, render child.
  return <>{children}</>
}