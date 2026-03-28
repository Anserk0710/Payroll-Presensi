import { useState } from 'react'

// Mengimpor resolver Zod.
import { zodResolver } from '@hookform/resolvers/zod'

// Mengimpor useForm.
import { useForm } from 'react-hook-form'

// Mengimpor Link dan useSearchParams.
import { Link, useSearchParams } from 'react-router-dom'

// Mengimpor Zod.
import { z } from 'zod'

// Mengimpor public API fetch.
import { publicApiFetch } from '../lib/api-client'

// Schema validasi reset password.
const resetPasswordSchema = z.object({
  // Token reset wajib diisi.
  token: z.string().min(1, 'Token wajib diisi'),
  // Password baru minimal 8 karakter.
  password: z.string().min(8, 'Password minimal 8 karakter'),
})

// Tipe form reset password.
type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

// Halaman reset password.
export function ResetPasswordPage() {
  // Mengambil query param token dari URL.
  const [searchParams] = useSearchParams()

  // Setup form.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
      password: '',
    },
  })

  // State sukses reset.
  const [isSuccess, setIsSuccess] = useState(false)

  // Handler submit form.
  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      // Panggil endpoint reset password.
      await publicApiFetch<null>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: values.token,
          password: values.password,
        }),
      })

      // Tandai sukses.
      setIsSuccess(true)
    } catch (error) {
      const message = (error as Error).message

      // Tampilkan error server di field yang paling relevan.
      setError(message.toLowerCase().includes('password') ? 'password' : 'token', {
        type: 'server',
        message,
      })
    }
  }

  // Render halaman reset password.
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Reset Password</h1>

        {isSuccess ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
            Password berhasil diubah.
            <div className="mt-3">
              <Link className="underline" to="/login">
                Kembali ke login
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-6 grid gap-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="mb-1 block text-sm font-medium">Token</label>
              <input
                {...register('token')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                type="text"
              />
              {errors.token && (
                <p className="mt-1 text-sm text-rose-600">{errors.token.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">New Password</label>
              <input
                {...register('password')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
                type="password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Menyimpan...' : 'Reset password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
