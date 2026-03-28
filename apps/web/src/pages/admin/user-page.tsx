// Mengimpor React Query hooks.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Mengimpor AppShell, RoleBadge, dan StatusBadge.
import { AppShell } from '../../components/app-shell'
import { RoleBadge } from '../../components/role-badge'
import { StatusBadge } from '../../components/status-badge'

// Mengimpor api fetch.
import { apiFetch } from '../../lib/api-client'

// Mengimpor tipe data master.
import type {
  PolicyGroupItem,
  RoleItem,
  UserListItem,
} from '../../types/master-data'

// Halaman user management.
export function UsersPage() {
  // React Query client.
  const queryClient = useQueryClient()

  // Query users.
  const { data: users = [], isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => apiFetch<UserListItem[]>('/users'),
  })

  // Query roles.
  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => apiFetch<RoleItem[]>('/roles'),
  })

  // Query policy groups.
  const { data: policyGroups = [] } = useQuery({
    queryKey: ['policy-groups'],
    queryFn: () => apiFetch<PolicyGroupItem[]>('/policy-groups'),
  })

  // Mutation assign roles.
  const updateRolesMutation = useMutation({
    mutationFn: (payload: { userId: string; roleIds: string[] }) =>
      apiFetch(`/users/${payload.userId}/roles`, {
        method: 'PATCH',
        body: JSON.stringify({
          roleIds: payload.roleIds,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  // Mutation assign policy group.
  const updatePolicyMutation = useMutation({
    mutationFn: (payload: { userId: string; policyGroupId: string | null }) =>
      apiFetch(`/users/${payload.userId}/policy`, {
        method: 'PATCH',
        body: JSON.stringify({
          policyGroupId: payload.policyGroupId,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  // Render halaman user management.
  return (
    <AppShell>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">User Management</h2>
        <p className="mt-2 text-sm text-slate-500">
          Phase 1 fokus ke pembacaan user dan assignment role/policy. Onboarding penuh masuk Phase 2.
        </p>

        {isLoadingUsers ? (
          <p className="mt-4 text-sm text-slate-500">Memuat user...</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left">
                  <th className="px-3 py-3">User</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Roles</th>
                  <th className="px-3 py-3">Policy</th>
                  <th className="px-3 py-3">Organization</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  // Role IDs yang sedang dimiliki user.
                  const selectedRoleIds = user.roles.map((role) => role.id)

                  return (
                    <tr key={user.id} className="border-b border-slate-100 align-top">
                      <td className="px-3 py-4">
                        <p className="font-medium">{user.fullName}</p>
                        <p className="text-slate-500">{user.email}</p>
                        <p className="text-slate-400">{user.employeeId || '-'}</p>
                      </td>

                      <td className="px-3 py-4">
                        <StatusBadge status={user.status} />
                      </td>

                      <td className="px-3 py-4">
                        <div className="mb-3 flex flex-wrap gap-2">
                          {user.roles.map((role) => (
                            <RoleBadge key={role.id} role={role.code} />
                          ))}
                        </div>

                        <div className="grid gap-2">
                          {roles.map((role) => {
                            const checked = selectedRoleIds.includes(role.id)

                            return (
                              <label key={role.id} className="flex items-center gap-2">
                                <input
                                  defaultChecked={checked}
                                  onChange={async (event) => {
                                    const nextRoleIds = event.target.checked
                                      ? [...selectedRoleIds, role.id]
                                      : selectedRoleIds.filter((id) => id !== role.id)

                                    await updateRolesMutation.mutateAsync({
                                      userId: user.id,
                                      roleIds: nextRoleIds,
                                    })
                                  }}
                                  type="checkbox"
                                />
                                <span>{role.name}</span>
                              </label>
                            )
                          })}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <select
                          className="rounded-xl border border-slate-300 px-3 py-2"
                          defaultValue={user.policyGroup?.id ?? ''}
                          onChange={async (event) => {
                            const value = event.target.value || null
                            await updatePolicyMutation.mutateAsync({
                              userId: user.id,
                              policyGroupId: value,
                            })
                          }}
                        >
                          <option value="">No policy</option>
                          {policyGroups.map((policy) => (
                            <option key={policy.id} value={policy.id}>
                              {policy.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-3 py-4">
                        <div className="grid gap-1 text-slate-600">
                          <p>Branch: {user.branch?.name ?? '-'}</p>
                          <p>Department: {user.department?.name ?? '-'}</p>
                          <p>Team: {user.team?.name ?? '-'}</p>
                          <p>Position: {user.position?.name ?? '-'}</p>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  )
}