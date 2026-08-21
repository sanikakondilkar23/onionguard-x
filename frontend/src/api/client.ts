/// <reference types="vite/client" />
/**
 * OnionGuard-X API Client
 * Centralised Axios instance for all backend communication & storage intelligence endpoints.
 */
import axios, { AxiosInstance, AxiosError } from 'axios'
import { ZoneData, SystemOverview, HardwareStatus } from '../data/simulation'

const envBase = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_API_BASE_URL : undefined
const API_BASE = envBase || 'http://localhost:8000'

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE}`,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const data = error.response?.data as Record<string, unknown> | undefined

    console.error('[OnionGuard API Error]', {
      status,
      message: data?.detail ?? data?.message ?? error.message,
      path: error.config?.url,
    })

    return Promise.reject(error)
  },
)

// ── Types ─────────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  app: string
  version: string
  environment: string
  uptime_seconds: number
  timestamp: string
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

export interface StockItem {
  id: string
  lot_id: string
  source: string
  bags: number
  weight_per_bag_kg: number
  total_kg: number
  total_tons: number
  status: string
  created_at: string
  /** Frontend-only enrichment (backend does not persist these yet). */
  onion_type?: string | null
  zone_id?: string | null
  /** false when the record only exists locally because the backend was unreachable. */
  synced?: boolean
}

export interface CreateStockPayload {
  source: string
  bags: number
  weight_per_bag_kg: number
  lot_id?: string
  onion_type?: string
  zone_id?: string
}

export interface InterventionResponse {
  status: string
  message: string
  record?: {
    timestamp: string
    action: string
    before: Record<string, any>
    after: Record<string, any>
    risk_reduction_points: number
    message: string
  }
  zone?: ZoneData
}

// ── API Methods ──────────────────────────────────────────────────────────────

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
  stock: {
    getAll: () => apiClient.get<StockItem[]>('/stock').then((r) => r.data),
    add: (payload: CreateStockPayload) =>
      apiClient.post<StockItem>('/stock', payload).then((r) => r.data),
  },
  storage: {
    getStatus: () => apiClient.get<SystemOverview>('/api/status').then((r) => r.data),
    getZones: () => apiClient.get<ZoneData[]>('/api/zones').then((r) => r.data),
    getZoneDetail: (zoneId: string) => apiClient.get<ZoneData>(`/api/zones/${zoneId}`).then((r) => r.data),
    controlFan: (state: "ON" | "OFF", zoneId = "ZONE-D") =>
      apiClient.post('/api/control/fan', { state, zone_id: zoneId }).then((r) => r.data),
    controlVent: (state: "OPEN" | "CLOSED", zoneId = "ZONE-D") =>
      apiClient.post('/api/control/vent', { state, zone_id: zoneId }).then((r) => r.data),
    runIntervention: (action = "FAN_VENT", zoneId = "ZONE-D") =>
      apiClient.post<InterventionResponse>('/api/simulation/intervention', { action, zone_id: zoneId }).then((r) => r.data),
    getHardwareStatus: () => apiClient.get<HardwareStatus>('/api/hardware/status').then((r) => r.data),
  }
}

export default api
