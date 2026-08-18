/**
 * OnionGuard-X API Client
 * Centralised Axios instance for all backend communication.
 */
import axios, { AxiosInstance, AxiosError } from 'axios'

// Base URL comes from Vite env or falls back to relative path (proxy)
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// ── Request Interceptor ───────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    // Future: attach auth token here
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response Interceptor ──────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const data = error.response?.data as Record<string, unknown> | undefined

    console.error('[OnionGuard API Error]', {
      status,
      message: data?.message ?? error.message,
      path: error.config?.url,
    })

    return Promise.reject(error)
  },
)

// ── Typed API Functions ───────────────────────────────────────────────────────

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  app: string
  version: string
  environment: string
  uptime_seconds: number
  timestamp: string
  python_version?: string
  platform?: string
}

export interface DatabaseHealthResponse {
  status: 'healthy' | 'degraded'
  database: {
    connected: boolean
    host: string
    port: number
    database: string
  }
  timestamp: string
}

export interface FullHealthResponse {
  status: 'healthy' | 'degraded'
  app: string
  version: string
  environment: string
  uptime_seconds: number
  subsystems: Record<string, { status: string; connected?: boolean }>
  timestamp: string
}

export interface SystemInfoResponse {
  app: string
  version: string
  tagline: string
  phases_complete: number[]
  phases_in_progress: number[]
  capabilities: Record<string, boolean>
  data_sources: Record<string, string>
}

export const api = {
  health: {
    check: () => apiClient.get<HealthResponse>('/health').then((r) => r.data),
    database: () =>
      apiClient.get<DatabaseHealthResponse>('/health/db').then((r) => r.data),
    full: () =>
      apiClient.get<FullHealthResponse>('/health/full').then((r) => r.data),
  },
  system: {
    info: () => apiClient.get<SystemInfoResponse>('/system').then((r) => r.data),
  },
}

export default api
