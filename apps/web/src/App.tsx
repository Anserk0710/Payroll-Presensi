import { Navigate, Route, Routes } from 'react-router-dom'

import { AuthProvider } from './auth/auth-provider'
import { ProtectedRoute } from './auth/protected-route'
import { AccessDeniedPage } from './pages/access-denied-page'
import { DashboardPage } from './pages/dashboard-page'
import { ForgotPasswordPage } from './pages/forgot-password-page'
import { LoginPage } from './pages/login-page'
import { OrganizationPage } from './pages/admin/organization-page'
import { PolicyGroupsPage } from './pages/admin/policy-groups-page'
import { UsersPage } from './pages/admin/user-page'
import { ResetPasswordPage } from './pages/reset-password'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<LoginPage />} path="/login" />
        <Route element={<ForgotPasswordPage />} path="/forgot-password" />
        <Route element={<ResetPasswordPage />} path="/reset-password" />
        <Route element={<AccessDeniedPage />} path="/access-denied" />

        <Route
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
          path="/"
        />
        <Route
          element={
            <ProtectedRoute requiredPermissions={['users.read']}>
              <UsersPage />
            </ProtectedRoute>
          }
          path="/admin/users"
        />
        <Route
          element={
            <ProtectedRoute requiredPermissions={['policy-groups.read']}>
              <PolicyGroupsPage />
            </ProtectedRoute>
          }
          path="/admin/policy-groups"
        />
        <Route
          element={
            <ProtectedRoute requiredPermissions={['organization.read']}>
              <OrganizationPage />
            </ProtectedRoute>
          }
          path="/admin/organization"
        />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </AuthProvider>
  )
}
