// Tipe user auth yang diterima frontend.
export type CurrentUser = {
  // ID user saat ini.
  id: string
  // Email user.
  email: string
  // Employee ID opsional.
  employeeId?: string | null
  // Nama lengkap user.
  fullName: string
  // Status user.
  status: string
  // Daftar role code user.
  roleCodes: string[]
  // Daftar permission code user.
  permissionCodes: string[]
  // Policy user saat ini.
  policyGroup: {
    id: string
    code: string
    name: string
  } | null
  // Branch user saat ini.
  branch: {
    id: string
    code: string
    name: string
  } | null
  // Department user saat ini.
  department: {
    id: string
    code: string
    name: string
  } | null
  // Team user saat ini.
  team: {
    id: string
    code: string
    name: string
  } | null
  // Position user saat ini.
  position: {
    id: string
    code: string
    name: string
  } | null
  // Scope access user.
  scopes: Array<{
    id: string
    scopeType: string
    branchId: string | null
    departmentId: string | null
    teamId: string | null
  }>
}

// Tipe response login/refresh.
export type AuthSessionResponse = {
  // Access token yang dipakai untuk request API.
  accessToken: string
  // User yang sedang login.
  user: CurrentUser
}