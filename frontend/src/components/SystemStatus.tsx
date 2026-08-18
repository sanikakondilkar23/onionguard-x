/**
 * SystemStatus Component
 * Displays live backend and database health on the Phase 1 landing page.
 */
import { useEffect, useState, useCallback } from 'react'
import api, { FullHealthResponse, SystemInfoResponse } from '@/api/client'

// ── Types ─────────────────────────────────────────────────────────────────────
type ConnectionState = 'checking' | 'connected' | 'degraded' | 'error'

interface SubsystemCardProps {
  name: string
  status: string
  connected?: boolean
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusDot({ state }: { state: ConnectionState }) {
  const colors: Record<ConnectionState, string> = {
    checking: 'bg-yellow-400 animate-pulse',
    connected: 'bg-risk-low animate-pulse-slow',
    degraded:  'bg-risk-high animate-pulse',
    error:     'bg-risk-critical',
  }
  return <span className={`status-dot ${colors[state]}`} />
}

function SubsystemCard({ name, status }: SubsystemCardProps) {
  const isActive = status === 'healthy'
  const isStarting = status === 'not_started'

  return (
    <div className={`flex items-center justify-between px-4 py-2.5 rounded-lg border transition-all
      ${isActive
        ? 'bg-risk-low/5 border-risk-low/20 text-risk-low'
        : isStarting
        ? 'bg-surface-700/30 border-surface-600/30 text-gray-500'
        : 'bg-risk-critical/5 border-risk-critical/20 text-risk-critical'}`}>
      <span className="text-sm font-medium capitalize">
        {name.replace(/_/g, ' ')}
      </span>
      <span className={`text-xs font-mono uppercase
        ${isActive ? 'text-risk-low' : isStarting ? 'text-gray-600' : 'text-risk-critical'}`}>
        {isStarting ? 'pending' : status}
      </span>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function SystemStatus() {
  const [health, setHealth] = useState<FullHealthResponse | null>(null)
  const [sysInfo, setSysInfo] = useState<SystemInfoResponse | null>(null)
  const [state, setState] = useState<ConnectionState>('checking')
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const fetchStatus = useCallback(async () => {
    setState('checking')
    setError(null)
    try {
      const [h, s] = await Promise.all([api.health.full(), api.system.info()])
      setHealth(h)
      setSysInfo(s)
      setState(h.status === 'healthy' ? 'connected' : 'degraded')
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      setState('error')
      setError('Cannot reach OnionGuard-X backend. Is it running?')
    }
  }, [])

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 10_000) // poll every 10s
    return () => clearInterval(interval)
  }, [fetchStatus])

  const stateLabel: Record<ConnectionState, string> = {
    checking:  'Checking...',
    connected: 'All Systems Operational',
    degraded:  'System Degraded',
    error:     'Connection Failed',
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* ── Main status card ─────────────────────────────────────────────── */}
      <div className={`card-glass p-6 transition-all duration-500
        ${state === 'connected' ? 'glow-green' : state === 'error' ? 'glow-red' : ''}`}>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <StatusDot state={state} />
            <div>
              <h2 className="text-lg font-semibold text-white">
                {stateLabel[state]}
              </h2>
              {lastUpdated && (
                <p className="text-xs text-gray-500">Last checked {lastUpdated}</p>
              )}
            </div>
          </div>
          <button
            id="refresh-status-btn"
            onClick={fetchStatus}
            className="btn-secondary text-sm py-1.5 px-4"
          >
            ↻ Refresh
          </button>
        </div>

        {error && (
          <div className="bg-risk-critical/10 border border-risk-critical/30 rounded-lg p-4 mb-4">
            <p className="text-risk-critical text-sm font-medium">{error}</p>
            <p className="text-gray-400 text-xs mt-1">
              Make sure <code className="font-mono text-brand-400">docker compose up</code> is running.
            </p>
          </div>
        )}

        {health && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Application',   value: health.app },
              { label: 'Version',       value: health.version },
              { label: 'Environment',   value: health.environment },
              { label: 'Uptime',        value: `${Math.floor(health.uptime_seconds)}s` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-surface-700/40 rounded-lg p-3">
                <p className="metric-label text-xs">{label}</p>
                <p className="text-white font-semibold mt-1 font-mono text-sm">{value}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Subsystems ───────────────────────────────────────────────────── */}
      {health && (
        <div className="card">
          <h3 className="section-title">Subsystem Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {Object.entries(health.subsystems).map(([key, val]) => (
              <SubsystemCard key={key} name={key} status={val.status} connected={val.connected} />
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-4">
            Subsystems marked <span className="text-gray-500 font-mono">pending</span> will
            activate in subsequent phases (3–35).
          </p>
        </div>
      )}

      {/* ── System Capabilities ───────────────────────────────────────────── */}
      {sysInfo && (
        <div className="card">
          <h3 className="section-title">Platform Capabilities</h3>
          <p className="section-subtitle">
            Phases complete: {sysInfo.phases_complete.join(', ')} of 57
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {Object.entries(sysInfo.capabilities).map(([key, active]) => (
              <div key={key}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs
                  ${active
                    ? 'bg-risk-low/5 text-risk-low'
                    : 'bg-surface-700/20 text-gray-600'}`}>
                <span>{active ? '✓' : '○'}</span>
                <span className="capitalize font-medium">{key.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>

          {/* Data source disclosure */}
          <div className="mt-6 pt-4 border-t border-surface-600">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Data Sources (Transparency Disclosure)
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {Object.entries(sysInfo.data_sources).map(([key, val]) => (
                <div key={key} className="bg-surface-700/30 rounded px-3 py-2">
                  <p className="text-xs text-gray-500 capitalize">{key.replace(/_/g, ' ')}</p>
                  <p className={`text-xs font-mono font-semibold mt-0.5
                    ${val === 'SIMULATED' || val === 'SYNTHETIC_PROTOTYPE'
                      ? 'text-brand-400'
                      : 'text-risk-low'}`}>
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
