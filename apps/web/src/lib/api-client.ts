// Mengimpor helper access token storage.
import { clearAccessToken, getAccessToken, setAccessToken } from './storage'

// Base URL API dari env.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api'

// Tipe envelope response dari backend.
type ApiEnvelope<T> = {
  // Flag sukses atau gagal.
  success: boolean
  // Pesan dari backend.
  message: string
  // Data utama response.
  data: T
}

// Helper internal untuk parse JSON aman.
async function parseJsonSafe(response: Response) {
  // Coba parse JSON.
  try {
    // Return hasil JSON.
    return await response.json()
  } catch {
    // Kalau gagal parse, return null.
    return null
  }
}

// Refresh access token menggunakan cookie refresh token.
export async function refreshAccessToken() {
  // Request refresh token ke backend.
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    // Method refresh.
    method: 'POST',
    // Wajib include agar cookie refresh token ikut terkirim.
    credentials: 'include',
  })

  // Parse body JSON jika ada.
  const json = (await parseJsonSafe(response)) as ApiEnvelope<{
    accessToken: string
  }> | null

  // Jika refresh gagal, hapus access token lama.
  if (!response.ok || !json?.data?.accessToken) {
    clearAccessToken()
    throw new Error(json?.message ?? 'Session expired')
  }

  // Simpan access token baru.
  setAccessToken(json.data.accessToken)

  // Return token baru.
  return json.data.accessToken
}

// Request API untuk endpoint public.
export async function publicApiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  // Menyiapkan headers dasar.
  const headers = new Headers(init?.headers)

  // Jika body JSON dikirim, set content type JSON.
  if (init?.body) {
    headers.set('Content-Type', 'application/json')
  }

  // Jalankan fetch ke backend.
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })

  // Parse body response.
  const json = (await parseJsonSafe(response)) as ApiEnvelope<T> | null

  // Jika status HTTP gagal, lempar error sederhana.
  if (!response.ok || !json?.success) {
    throw new Error(json?.message ?? 'Request gagal')
  }

  // Return data utama response.
  return json.data
}

// Request API yang otomatis membawa access token dan retry refresh sekali.
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  retry = true,
): Promise<T> {
  // Menyiapkan headers.
  const headers = new Headers(init?.headers)

  // Jika ada body, set JSON content type.
  if (init?.body) {
    headers.set('Content-Type', 'application/json')
  }

  // Ambil access token saat ini dari localStorage.
  const accessToken = getAccessToken()

  // Jika token ada, pasang ke Authorization header.
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  // Jalankan fetch.
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })

  // Jika token expired dan masih boleh retry, coba refresh sekali.
  if (response.status === 401 && retry) {
    // Refresh access token baru.
    await refreshAccessToken()

    // Ulang request sekali dengan token baru.
    return apiFetch<T>(path, init, false)
  }

  // Parse body response.
  const json = (await parseJsonSafe(response)) as ApiEnvelope<T> | null

  // Jika gagal, lempar error sederhana.
  if (!response.ok || !json?.success) {
    throw new Error(json?.message ?? 'Request gagal')
  }

  // Return data utama.
  return json.data
}