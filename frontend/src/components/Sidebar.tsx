import { HardwareStatus } from "../data/simulation";
import { UserRole } from "./pages/LoginPage";

export type NavPage =
  | "overview"
  | "digital_twin"
  | "prediction"
  | "what_if"
  | "control"
  | "analytics"
  | "stock"
  | "alerts"
  | "facilities"
  | "batch_qr"
  | "financials";

interface SidebarProps {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  hardware: HardwareStatus;
  role: UserRole;
}

export default function Sidebar({ activePage, setActivePage, hardware, role }: SidebarProps) {
  const navItems: { id: NavPage; label: string; icon: string; roles: UserRole[] }[] = [
    { id: "overview", label: "Overview", icon: "📊", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "digital_twin", label: "Storage Digital Twin", icon: "🏢", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "prediction", label: "AI Prediction", icon: "📈", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "what_if", label: "What-If", icon: "⚡", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "control", label: "Control Center", icon: "🎛️", roles: ["ADMIN", "OPERATOR"] },
    { id: "analytics", label: "Analytics", icon: "📉", roles: ["ADMIN", "STORAGE_MANAGER", "VIEWER"] },
    { id: "stock", label: "Stock Inventory", icon: "📦", roles: ["ADMIN", "STORAGE_MANAGER"] },
    { id: "alerts", label: "Alert Center", icon: "🚨", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "facilities", label: "Facilities", icon: "🏗️", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "batch_qr", label: "Batch / QR", icon: "🔳", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    { id: "financials", label: "Financials", icon: "₹", roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
  ];

  const visibleNavItems = navItems.filter((i) => i.roles.includes(role));

  return (
    <aside className="w-64 bg-gray-100 flex flex-col justify-between shrink-0 h-screen sticky top-0 font-sans z-30 select-none border-r border-gray-200">
      <div>
        {/* Brand */}
        <div className="p-5 border-b border-gray-200/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-xl shadow-lg shadow-orange-500/20">
            🧅
          </div>
          <div>
            <div className="text-sm font-black tracking-tight text-gray-900 flex items-center gap-0.5">
              ONION<span className="text-orange-500">GUARD</span>-X
            </div>
            <div className="text-[9px] font-mono text-gray-400 uppercase tracking-[0.2em]">
              Storage Intelligence
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="p-3 space-y-0.5 mt-1">
          <div className="px-3 py-2 text-[9px] font-mono font-semibold uppercase text-gray-400 tracking-[0.15em]">
            Navigation
          </div>
          {visibleNavItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-orange-500/10 text-orange-600 shadow-sm shadow-orange-500/5"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm w-5 text-center">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Hardware Status */}
      <div className="p-4 mx-3 mb-3 rounded-xl bg-white border border-gray-200/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-wider">
            Hardware
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-100 text-amber-700 font-bold">
            {hardware.mode}
          </span>
        </div>

        <div className="space-y-1.5 pt-1.5 border-t border-gray-100 font-mono text-[10px]">
          <div className="flex justify-between text-gray-400">
            <span>ESP32 Node:</span>
            <span className={hardware.esp32.connected ? "text-emerald-600 font-semibold" : "text-amber-600 font-semibold"}>
              {hardware.esp32.status}
            </span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Zone:</span>
            <span className="text-gray-700 font-semibold">ZONE-D</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Zones:</span>
            <span className="text-gray-600">6 (A..F)</span>
          </div>
        </div>

        <div className="pt-1.5 flex items-center gap-1.5 text-[9px] text-gray-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Wi-Fi HTTP • 12ms</span>
        </div>
      </div>
    </aside>
  );
}
