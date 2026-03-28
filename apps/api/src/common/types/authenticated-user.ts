export type AuthenticatedUser = {
    id: string
    email: string
    fullName: string
    status: string
    roleCodes: string[]
    permissionCodes: string[]
    policyGroupId: string | null
    branchId: string | null
    departmentId: string | null
    teamId: string | null
    scopes: Array<{
        scopeType: string
        branchId: string | null
        departmentId: string | null
        teamId: string | null
    }>
}
