import { HardwareStatus } from "../data/simulation";

interface HeaderProps {
  hardware: HardwareStatus;
  onTriggerProblem: () => void;
  onRunIntervention: () => void;
  onLogout: () => void;
  loading: boolean;
  activePageTitle: string;
  canOperate: boolean;
}

export default function Header({
  hardware,
  onTriggerProblem,
  onRunIntervention,
  onLogout,
  loading,
  activePageTitle,
  canOperate,
}: HeaderProps) {
  return (
    <header className="h-14 bg-white border-b border-gray-200/80 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-extrabold text-gray-900 tracking-tight">
          {activePageTitle}
        </h1>
        <span className="text-gray-200">|</span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-medium text-emerald-600 uppercase tracking-wider">
            ONLINE
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200/80 text-[11px] font-mono">
          <div className="flex items-center gap-1">
            <span className="text-gray-400">MODE</span>
            <span className="text-orange-600 font-bold">{hardware.mode}</span>
          </div>
          <span className="text-gray-200">·</span>
          <div className="flex items-center gap-1">
            <span className="text-gray-400">ESP32</span>
            <span className={hardware.esp32.connected ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
              {hardware.esp32.status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onTriggerProblem}
            disabled={loading || !canOperate}
            title={canOperate ? "" : "Requires Operator/Admin role"}
            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-[11px] font-semibold font-mono transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ⚠️ SIMULATE
          </button>
          <button
            onClick={onRunIntervention}
            disabled={loading || !canOperate}
            title={canOperate ? "" : "Requires Operator/Admin role"}
            className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg text-[11px] font-bold font-mono shadow-md shadow-orange-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ⚡ INTERVENE
          </button>
          <button
            onClick={onLogout}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-500 border border-gray-200 rounded-lg text-[11px] font-semibold font-mono transition-all"
          >
            ↩ Logout
          </button>
        </div>
      </div>
    </header>
  );
}
