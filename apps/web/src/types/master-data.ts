// Tipe role untuk dropdown dan badge.
export type RoleItem = {
  id: string
  code: string
  name: string
  description?: string | null
  permissions: Array<{
    id: string
    code: string
    name: string
  }>
}

// Tipe policy group.
export type PolicyGroupItem = {
  id: string
  code: string
  name: string
  description?: string | null
  isActive: boolean
}

// Tipe branch.
export type BranchItem = {
  id: string
  code: string
  name: string
  isActive: boolean
}

// Tipe department.
export type DepartmentItem = {
  id: string
  code: string
  name: string
  isActive: boolean
  branch: BranchItem
}

// Tipe team.
export type TeamItem = {
  id: string
  code: string
  name: string
  isActive: boolean
  department: DepartmentItem
}

// Tipe position.
export type PositionItem = {
  id: string
  code: string
  name: string
  level?: number | null
  isActive: boolean
}

// Tipe user management list.
export type UserListItem = {
  id: string
  email: string
  employeeId?: string | null
  fullName: string
  status: string
  roles: Array<{
    id: string
    code: string
    name: string
  }>
  policyGroup: PolicyGroupItem | null
  branch: BranchItem | null
  department: DepartmentItem | null
  team: TeamItem | null
  position: PositionItem | null
  scopes: Array<{
    id: string
    scopeType: string
    branchId: string | null
    departmentId: string | null
    teamId: string | null
  }>
}