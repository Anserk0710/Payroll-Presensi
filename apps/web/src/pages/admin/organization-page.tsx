// Mengimpor React Query hooks.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Mengimpor useForm.
import { useForm } from 'react-hook-form'

// Mengimpor AppShell.
import { AppShell } from '../../components/app-shell'

// Mengimpor api fetch.
import { apiFetch } from '../../lib/api-client'

// Mengimpor tipe master data.
import type {
  BranchItem,
  DepartmentItem,
  PositionItem,
  TeamItem,
} from '../../types/master-data'

// Tipe form branch.
type BranchFormValues = {
  code: string
  name: string
}

// Tipe form department.
type DepartmentFormValues = {
  code: string
  name: string
  branchId: string
}

// Tipe form team.
type TeamFormValues = {
  code: string
  name: string
  departmentId: string
}

// Tipe form position.
type PositionFormValues = {
  code: string
  name: string
  level?: number
}

// Halaman organization management.
export function OrganizationPage() {
  // React Query client.
  const queryClient = useQueryClient()

  // Query data master organisasi.
  const { data: branches = [] } = useQuery({
    queryKey: ['branches'],
    queryFn: () => apiFetch<BranchItem[]>('/organization/branches'),
  })

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => apiFetch<DepartmentItem[]>('/organization/departments'),
  })

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: () => apiFetch<TeamItem[]>('/organization/teams'),
  })

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => apiFetch<PositionItem[]>('/organization/positions'),
  })

  // Form branch.
  const branchForm = useForm<BranchFormValues>()

  // Form department.
  const departmentForm = useForm<DepartmentFormValues>()

  // Form team.
  const teamForm = useForm<TeamFormValues>()

  // Form position.
  const positionForm = useForm<PositionFormValues>()

  // Mutation create branch.
  const createBranch = useMutation({
    mutationFn: (values: BranchFormValues) =>
      apiFetch('/organization/branches', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          isActive: true,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branches'] })
      branchForm.reset()
    },
  })

  // Mutation create department.
  const createDepartment = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      apiFetch('/organization/departments', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          isActive: true,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['departments'] })
      departmentForm.reset()
    },
  })

  // Mutation create team.
  const createTeam = useMutation({
    mutationFn: (values: TeamFormValues) =>
      apiFetch('/organization/teams', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          isActive: true,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['teams'] })
      teamForm.reset()
    },
  })

  // Mutation create position.
  const createPosition = useMutation({
    mutationFn: (values: PositionFormValues) =>
      apiFetch('/organization/positions', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          isActive: true,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['positions'] })
      positionForm.reset()
    },
  })

  // Render halaman organization.
  return (
    <AppShell>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Branches</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={branchForm.handleSubmit(async (values) => {
              await createBranch.mutateAsync(values)
            })}
          >
            <input
              {...branchForm.register('code')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HQ"
            />
            <input
              {...branchForm.register('name')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Headquarters"
            />
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-white" type="submit">
              Tambah Branch
            </button>
          </form>

          <div className="mt-4 grid gap-2">
            {branches.map((branch) => (
              <div key={branch.id} className="rounded-xl border border-slate-200 p-3">
                <p className="font-medium">{branch.name}</p>
                <p className="text-sm text-slate-500">{branch.code}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Departments</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={departmentForm.handleSubmit(async (values) => {
              await createDepartment.mutateAsync(values)
            })}
          >
            <input
              {...departmentForm.register('code')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HR"
            />
            <input
              {...departmentForm.register('name')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Human Resources"
            />
            <select
              {...departmentForm.register('branchId')}
              className="rounded-xl border border-slate-300 px-3 py-2"
            >
              <option value="">Pilih branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-white" type="submit">
              Tambah Department
            </button>
          </form>

          <div className="mt-4 grid gap-2">
            {departments.map((department) => (
              <div key={department.id} className="rounded-xl border border-slate-200 p-3">
                <p className="font-medium">{department.name}</p>
                <p className="text-sm text-slate-500">
                  {department.code} • {department.branch.name}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Teams</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={teamForm.handleSubmit(async (values) => {
              await createTeam.mutateAsync(values)
            })}
          >
            <input
              {...teamForm.register('code')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HR-OPS"
            />
            <input
              {...teamForm.register('name')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HR Operations"
            />
            <select
              {...teamForm.register('departmentId')}
              className="rounded-xl border border-slate-300 px-3 py-2"
            >
              <option value="">Pilih department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-white" type="submit">
              Tambah Team
            </button>
          </form>

          <div className="mt-4 grid gap-2">
            {teams.map((team) => (
              <div key={team.id} className="rounded-xl border border-slate-200 p-3">
                <p className="font-medium">{team.name}</p>
                <p className="text-sm text-slate-500">
                  {team.code} • {team.department.name}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Positions</h2>
          <form
            className="mt-4 grid gap-3"
            onSubmit={positionForm.handleSubmit(async (values) => {
              await createPosition.mutateAsync(values)
            })}
          >
            <input
              {...positionForm.register('code')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HR-MANAGER"
            />
            <input
              {...positionForm.register('name')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="HR Manager"
            />
            <input
              {...positionForm.register('level', { valueAsNumber: true })}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="3"
              type="number"
            />
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-white" type="submit">
              Tambah Position
            </button>
          </form>

          <div className="mt-4 grid gap-2">
            {positions.map((position) => (
              <div key={position.id} className="rounded-xl border border-slate-200 p-3">
                <p className="font-medium">{position.name}</p>
                <p className="text-sm text-slate-500">
                  {position.code} • Level {position.level ?? '-'}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  )
}