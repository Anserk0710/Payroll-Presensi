// Mengimpor Link.
import { Link } from 'react-router-dom'

// Halaman saat user login tetapi tidak punya akses.
export function AccessDeniedPage() {
  // Render halaman access denied.
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-500">
          Akun kamu login, tetapi tidak punya akses ke halaman ini.
        </p>
        <Link className="mt-4 inline-block underline" to="/">
          Kembali ke dashboard
        </Link>
      </div>
    </div>
  )
}