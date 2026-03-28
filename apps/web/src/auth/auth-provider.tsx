// Mengimpor helper React.
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

// Mengimpor helper API dan storage.
import { apiFetch, publicApiFetch } from '../lib/api-client'
import { clearAccessToken, setAccessToken } from '../lib/storage'

import { AuthContext, type AuthContextValue } from './auth-context'

// Mengimpor tipe auth.
import type { AuthSessionResponse, CurrentUser } from '../types/auth'

// Provider auth untuk seluruh aplikasi.
export function AuthProvider({ children }: { children: ReactNode }) {
  // State user login saat ini.
  const [user, setUser] = useState<CurrentUser | null>(null)

  // State menandai bootstrap selesai.
  const [isReady, setIsReady] = useState(false)

  // State loading umum auth.
  const [isLoading, setIsLoading] = useState(false)

  // Bootstrap auth saat aplikasi pertama kali dibuka.
  useEffect(() => {
    // Menjalankan fungsi bootstrap async.
    const bootstrap = async () => {
      // Tandai loading aktif.
      setIsLoading(true)

      try {
        // Coba ambil current user.
        const me = await apiFetch<CurrentUser>('/auth/me', {
          method: 'GET',
        })

        // Jika sukses, simpan user.
        setUser(me)
      } catch {
        // Jika gagal, anggap belum login dan bersihkan token lama.
        clearAccessToken()
        setUser(null)
      } finally {
        // Tandai bootstrap selesai.
        setIsLoading(false)
        setIsReady(true)
      }
    }

    // Jalankan bootstrap.
    bootstrap()
  }, [])

  // Function login.
  const login = useCallback(
    async (values: { email: string; password: string }) => {
      // Tandai loading.
      setIsLoading(true)

      try {
        // Panggil endpoint login public.
        const result = await publicApiFetch<AuthSessionResponse>(
          '/auth/login',
          {
            method: 'POST',
            body: JSON.stringify(values),
          },
        )

        // Simpan access token ke localStorage.
        setAccessToken(result.accessToken)

        // Simpan user ke state.
        setUser(result.user)
      } finally {
        // Akhiri loading.
        setIsLoading(false)
      }
    },
    [],
  )

  // Function logout.
  const logout = useCallback(async () => {
    // Tandai loading.
    setIsLoading(true)

    try {
      // Coba hit endpoint logout.
      await apiFetch<null>('/auth/logout', {
        method: 'POST',
      })
    } catch {
      // Error logout boleh diabaikan karena kita tetap akan membersihkan state lokal.
    } finally {
      // Hapus access token lokal.
      clearAccessToken()
      // Hapus user dari state.
      setUser(null)
      // Akhiri loading.
      setIsLoading(false)
    }
  }, [])

  // Helper cek role user.
  const hasRole = useCallback((roles: string[]) => {
    // Jika belum ada user, langsung false.
    if (!user) {
      return false
    }

    // Lolos jika user punya salah satu role yang diminta.
    return roles.some((role) => user.roleCodes.includes(role))
  }, [user])

  // Helper cek permission user.
  const hasPermission = useCallback((permissions: string[]) => {
    // Jika belum ada user, langsung false.
    if (!user) {
      return false
    }

    // Semua permission yang diminta harus ada.
    return permissions.every((permission) =>
      user.permissionCodes.includes(permission),
    )
  }, [user])

  // Memoized value agar render tidak berlebihan.
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      isLoading,
      login,
      logout,
      hasRole,
      hasPermission,
    }),
    [user, isReady, isLoading, login, logout, hasRole, hasPermission],
  )

  // Menyediakan auth context ke seluruh subtree.
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
