// Mengimpor React Query hooks.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Mengimpor useForm.
import { useForm } from 'react-hook-form'

// Mengimpor AppShell.
import { AppShell } from '../../components/app-shell'

// Mengimpor api fetch.
import { apiFetch } from '../../lib/api-client'

// Mengimpor tipe policy group.
import type { PolicyGroupItem } from '../../types/master-data'

// Tipe form policy group create.
type PolicyGroupFormValues = {
  code: string
  name: string
  description: string
}

// Halaman policy groups.
export function PolicyGroupsPage() {
  // React Query client untuk invalidasi cache.
  const queryClient = useQueryClient()

  // Query daftar policy groups.
  const { data: policyGroups = [], isLoading } = useQuery({
    queryKey: ['policy-groups'],
    queryFn: () => apiFetch<PolicyGroupItem[]>('/policy-groups'),
  })

  // Setup form create policy group.
  const { register, handleSubmit, reset } = useForm<PolicyGroupFormValues>()

  // Mutation create policy group.
  const createMutation = useMutation({
    mutationFn: (values: PolicyGroupFormValues) =>
      apiFetch<PolicyGroupItem>('/policy-groups', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          isActive: true,
        }),
      }),
    onSuccess: async () => {
      // Refresh cache list setelah create sukses.
      await queryClient.invalidateQueries({ queryKey: ['policy-groups'] })
      // Reset form.
      reset()
    },
  })

  // Handler submit form.
  const onSubmit = async (values: PolicyGroupFormValues) => {
    // Jalankan mutation create.
    await createMutation.mutateAsync(values)
  }

  // Render halaman policy groups.
  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Create Policy Group</h2>
          <form className="mt-4 grid gap-3" onSubmit={handleSubmit(onSubmit)}>
            <input
              {...register('code')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="FIXED_OFFICE_HOURS"
            />
            <input
              {...register('name')}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Fixed Office Hours"
            />
            <textarea
              {...register('description')}
              className="min-h-24 rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Deskripsi policy group"
            />
            <button
              className="rounded-xl bg-slate-900 px-4 py-2 text-white"
              disabled={createMutation.isPending}
              type="submit"
            >
              {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Policy Groups</h2>

          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500">Memuat policy groups...</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {policyGroups.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.code}</p>
                      <p className="mt-2 text-sm text-slate-600">
                        {item.description || '-'}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        item.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}