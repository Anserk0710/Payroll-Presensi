import { useState } from 'react'
// Mengimpor resolver Zod.
import { zodResolver } from '@hookform/resolvers/zod'

// Mengimpor useForm.
import { useForm } from 'react-hook-form'

// Mengimpor Link.
import { Link } from 'react-router-dom'

// Mengimpor Zod.
import { z } from 'zod'

// Mengimpor public API fetch.
import { publicApiFetch } from '../lib/api-client'

// Schema validasi forgot password.
const forgotPasswordSchema = z.object({
  // Email wajib valid.
  email: z.string().email('Email tidak valid'),
})

// Tipe form forgot password.
type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

// Komponen halaman forgot password.
export function ForgotPasswordPage() {
  // Setup form.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  // State untuk menampilkan dev token.
  const [devToken, setDevToken] = useState<string | null>(null)

  // Handler submit form.
  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      // Hit endpoint forgot password.
      const result = await publicApiFetch<{ devOnlyResetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify(values),
        },
      )

      // Simpan dev token jika ada.
      setDevToken(result.devOnlyResetToken ?? null)

      // Reset form.
      reset()
    } catch (error) {
      // Tampilkan error sederhana.
      setError('email', {
        type: 'server',
        message: (error as Error).message,
      })
    }
  }

  // Render halaman forgot password.
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Forgot Password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Masukkan email. Pada local development, token reset akan ditampilkan.
        </p>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              {...register('email')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              type="email"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <button
            className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim reset token'}
          </button>
        </form>

        {devToken && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="font-medium">Dev only reset token:</p>
            <p className="mt-1 break-all">{devToken}</p>
            <Link className="mt-2 inline-block underline" to={`/reset-password?token=${devToken}`}>
              Buka halaman reset password
            </Link>
          </div>
        )}

        <div className="mt-4 text-sm">
          <Link className="underline" to="/login">
            Kembali ke login
          </Link>
        </div>
      </div>
    </div>
  )
}