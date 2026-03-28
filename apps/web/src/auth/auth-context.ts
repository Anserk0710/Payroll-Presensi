import { createContext, useContext } from 'react'

import type { CurrentUser } from '../types/auth'

export type AuthContextValue = {
  user: CurrentUser | null
  isReady: boolean
  isLoading: boolean
  login: (values: { email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  hasRole: (roles: string[]) => boolean
  hasPermission: (permissions: string[]) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
