// Mengimpor resolver Zod untuk React Hook Form.
import { zodResolver } from '@hookform/resolvers/zod'

// Mengimpor useForm.
import { useForm } from 'react-hook-form'

// Mengimpor Link dan useNavigate.
import { Link, useNavigate } from 'react-router-dom'

// Mengimpor Zod.
import { z } from 'zod'

// Mengimpor auth hook.
import { useAuth } from '../auth/auth-context'

// Schema validasi form login.
const loginSchema = z.object({
  // Email wajib valid.
  email: z.string().email('Email tidak valid'),
  // Password minimal 8 karakter.
  password: z.string().min(8, 'Password minimal 8 karakter'),
})

// Tipe form login dari schema Zod.
type LoginFormValues = z.infer<typeof loginSchema>

// Komponen halaman login.
export function LoginPage() {
  // Hook navigate untuk redirect setelah login.
  const navigate = useNavigate()

  // Ambil function login dari auth context.
  const { login, isLoading } = useAuth()

  // Setup React Hook Form.
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@example.com',
      password: '',
    },
  })

  // Handler submit form login.
  const onSubmit = async (values: LoginFormValues) => {
    try {
      // Jalankan login via auth provider.
      await login(values)

      // Redirect ke dashboard setelah sukses.
      navigate('/')
    } catch (error) {
      // Tampilkan error global sederhana di field password.
      setError('password', {
        type: 'server',
        message: (error as Error).message,
      })
    }
  }

  // Render halaman login.
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Login</h1>
        <p className="mt-2 text-sm text-slate-500">
          Masuk untuk mengakses employee area dan admin area.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Untuk local dev, password admin mengikuti nilai `SEED_ADMIN_PASSWORD` di backend.
        </p>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              {...register('email')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              placeholder="admin@example.com"
              type="email"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input
              {...register('password')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
              placeholder="******"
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
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? 'Masuk...' : 'Login'}
          </button>
        </form>

        <div className="mt-4 text-sm">
          <Link className="text-slate-900 underline" to="/forgot-password">
            Forgot password
          </Link>
        </div>
      </div>
    </div>
  )
}
