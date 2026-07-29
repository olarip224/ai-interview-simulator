import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/auth'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

const apiClient = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
})

// Shared promise deduplicates concurrent 401 refresh attempts so a single
// revoked refresh token doesn't cause a spurious logout when two requests
// both receive 401 simultaneously.
let refreshPromise: Promise<void> | null = null

// ─── Request interceptor: inject Bearer token ──────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState()
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// FastAPI's HTTPBearer returns 403 with this exact message when the Authorization
// header is missing/malformed entirely — distinct from our own ForbiddenError's 403
// (a legitimate "you can't access this resource" response), which must NOT trigger
// a refresh/logout. An expired-but-present token instead flows through our own
// AuthenticationError as a clean 401, already handled below.
function isMissingAuthHeader(error: unknown): boolean {
  const response = (error as { response?: { status?: number; data?: { detail?: unknown } } })?.response
  return response?.status === 403 && response.data?.detail === 'Not authenticated'
}

// ─── Response interceptor: silent 401 refresh ─────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Global 429 toast — supplements (doesn't replace) any feature-specific inline
    // error message the caller shows, so this never regresses existing handling.
    if (error.response?.status === 429) {
      toast.error('Too many requests — please slow down and try again shortly.')
    }

    const originalConfig: InternalAxiosRequestConfig = error.config ?? {}
    const isAuthFailure = error.response?.status === 401 || isMissingAuthHeader(error)

    if (!isAuthFailure || originalConfig._retry) {
      return Promise.reject(error)
    }

    const { refreshToken, refreshTokens, clearAuth } = useAuthStore.getState()

    if (!refreshToken) {
      clearAuth()
      if (typeof window !== 'undefined') window.location.href = '/login'
      return Promise.reject(error)
    }

    try {
      originalConfig._retry = true
      refreshPromise = refreshPromise ?? refreshTokens().finally(() => { refreshPromise = null })
      await refreshPromise
      return apiClient.request(originalConfig)
    } catch (refreshError) {
      clearAuth()
      if (typeof window !== 'undefined') window.location.href = '/login'
      return Promise.reject(refreshError)
    }
  }
)

export default apiClient
