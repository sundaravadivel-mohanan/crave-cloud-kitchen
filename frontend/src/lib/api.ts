import axios from 'axios'

// Empty base → relative "/api" requests, proxied by nginx (Docker) or the Vite
// dev server. Override with VITE_API_BASE_URL only for split-origin deploys.
export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

export const api = axios.create({ baseURL: API_BASE })

// Attach the JWT (if present) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Surface a readable message from the API's { message } error envelope.
export function apiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined
    return data?.message ?? err.message ?? fallback
  }
  return fallback
}
