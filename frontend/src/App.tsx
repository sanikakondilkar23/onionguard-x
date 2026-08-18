/**
 * OnionGuard-X Phase 1 App
 * Foundation landing page — verifies full stack connectivity.
 */
import SystemStatus from '@/components/SystemStatus'

export default function App() {
  return (
    <div className="min-h-screen p-6 md:p-10">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="max-w-4xl mx-auto mb-10">
        <div className="flex items-start gap-4">
          {/* Logo mark */}
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700
                          flex items-center justify-center text-2xl font-black text-white
                          shadow-lg shadow-brand-500/30 flex-shrink-0">
            🧅
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              <span className="text-gradient-brand">OnionGuard</span>
              <span className="text-white">-X</span>
            </h1>
            <p className="text-gray-400 mt-1 text-sm md:text-base">
              Autonomous Post-Harvest Decision Intelligence Platform
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className="badge-risk-low text-xs">Phase 1 — Foundation</span>
              <span className="text-gray-600 text-xs">|</span>
              <span className="text-gray-500 text-xs font-mono">v1.0.0</span>
            </div>
          </div>
        </div>

        {/* Phase description */}
        <div className="mt-6 p-4 bg-surface-800/60 border border-surface-600/40 rounded-xl">
          <p className="text-sm text-gray-300 leading-relaxed">
            <span className="text-brand-400 font-semibold">Phase 1 complete.</span>{' '}
            The full stack is initialised — React frontend, FastAPI backend, and PostgreSQL database
            are connected and running. Subsequent phases (3–52) will activate sensor simulation,
            digital twins, AI/ML pipelines, market intelligence, and the decision engine.
          </p>
        </div>
      </header>

      {/* ── System Status ─────────────────────────────────────────────────── */}
      <main>
        <SystemStatus />
      </main>

      {/* ── Architecture reminder ─────────────────────────────────────────── */}
      <footer className="max-w-4xl mx-auto mt-10 pt-6 border-t border-surface-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { layer: 'Frontend', tech: 'React + TypeScript + Tailwind', port: '3000', color: 'text-blue-400' },
            { layer: 'Backend',  tech: 'FastAPI + SQLAlchemy',          port: '8000', color: 'text-brand-400' },
            { layer: 'Database', tech: 'PostgreSQL + Alembic',          port: '5432', color: 'text-purple-400' },
          ].map(({ layer, tech, port, color }) => (
            <div key={layer} className="bg-surface-800/40 rounded-lg p-3">
              <p className={`text-xs font-bold uppercase tracking-wider ${color}`}>{layer}</p>
              <p className="text-gray-300 text-xs mt-1">{tech}</p>
              <p className="text-gray-600 text-xs font-mono mt-1">:{port}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-gray-700 text-xs mt-4">
          OnionGuard-X © 2024 — Built for Smart India Hackathon
        </p>
      </footer>
    </div>
  )
}
