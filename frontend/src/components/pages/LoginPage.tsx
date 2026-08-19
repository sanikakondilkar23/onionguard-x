import { useState } from "react";

export type UserRole = "ADMIN" | "STORAGE_MANAGER" | "OPERATOR" | "VIEWER";

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
}

const roles: { id: UserRole; label: string; icon: string; desc: string; tag: string }[] = [
  {
    id: "ADMIN",
    label: "Administrator",
    icon: "🛡️",
    desc: "Full access to all modules, settings, and controls.",
    tag: "Full Access",
  },
  {
    id: "STORAGE_MANAGER",
    label: "Storage Manager",
    icon: "📦",
    desc: "Stock intake, analytics, reports, and alerts.",
    tag: "Operations",
  },
  {
    id: "OPERATOR",
    label: "Operator",
    icon: "⚙️",
    desc: "Live monitoring, fan & vent controls, alerts.",
    tag: "Controls",
  },
  {
    id: "VIEWER",
    label: "Viewer",
    icon: "👁️",
    desc: "Read-only access to dashboards and reports.",
    tag: "Read Only",
  },
];

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [selected, setSelected] = useState<UserRole>("VIEWER");
  const [entering, setEntering] = useState(false);

  const handleLogin = () => {
    setEntering(true);
    setTimeout(() => onLogin(selected), 400);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-500/[0.06] rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-2xl shadow-lg shadow-orange-500/25">
            🧅
          </div>
          <div>
            <div className="text-xl font-black text-gray-900 tracking-tight">
              ONION<span className="text-orange-500">GUARD</span>-X
            </div>
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-[0.25em]">
              Storage Intelligence Platform
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-7 shadow-sm">
          <div className="mb-6">
            <div className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-[0.2em] mb-2">
              Select Role
            </div>
            <h2 className="text-gray-900 text-lg font-semibold">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-1">Choose your role to continue into the dashboard.</p>
          </div>

          {/* Role cards */}
          <div className="space-y-2">
            {roles.map((r) => {
              const active = selected === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                  className={`w-full flex items-center gap-3.5 p-3.5 rounded-xl border transition-all duration-150 text-left ${
                    active
                      ? "bg-orange-50 border-orange-200 shadow-sm shadow-orange-500/5"
                      : "bg-gray-50/50 border-gray-200/80 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div className="text-xl w-8 text-center shrink-0">{r.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${active ? "text-orange-700" : "text-gray-700"}`}>
                        {r.label}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                          active
                            ? "bg-orange-100 text-orange-600"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {r.tag}
                      </span>
                    </div>
                    <p className={`text-xs mt-0.5 ${active ? "text-gray-500" : "text-gray-400"}`}>
                      {r.desc}
                    </p>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                      active ? "border-orange-500 bg-orange-500" : "border-gray-300"
                    }`}
                  >
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Submit */}
          <button
            onClick={handleLogin}
            disabled={entering}
            className="w-full mt-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-orange-500/20 disabled:opacity-40 transition-all"
          >
            {entering ? "Entering..." : "Enter Dashboard"}
          </button>

          <p className="text-[10px] text-gray-400 text-center mt-4">
            Demo mode — no real authentication required
          </p>
        </div>
      </div>
    </div>
  );
}
