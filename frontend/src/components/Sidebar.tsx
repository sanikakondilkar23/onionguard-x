import { HardwareStatus } from "../data/simulation";
import { UserRole } from "./pages/LoginPage";
import { Badge, StatusDot } from "./watermelon";
import {
  IconGauge,
  IconLayout,
  IconTrend,
  IconShuffle,
  IconFan,
  IconBell,
  IconBox,
  IconWarehouse,
  IconChart,
  IconCoins,
  IconOnion,
  IconBolt,
} from "./icons";

export type NavPage =
  | "overview"
  | "digital_twin"
  | "monitoring"
  | "prediction"
  | "what_if"
  | "control"
  | "analytics"
  | "stock"
  | "alerts"
  | "facilities"
  | "financials";

interface NavItem {
  id: NavPage;
  label: string;
  icon: (props: { width?: number; height?: number }) => JSX.Element;
  roles: UserRole[];
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Monitor",
    items: [
      { id: "overview", label: "Overview", icon: IconGauge, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
      { id: "digital_twin", label: "Storage Map", icon: IconLayout, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
      { id: "monitoring", label: "Live Monitoring", icon: IconBolt, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
      { id: "facilities", label: "Storage", icon: IconWarehouse, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
      { id: "prediction", label: "Spoilage Risk", icon: IconTrend, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
      { id: "what_if", label: "Scenario Simulator", icon: IconShuffle, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    ],
  },
  {
    title: "Operate",
    items: [
      { id: "control", label: "Ventilation", icon: IconFan, roles: ["ADMIN", "OPERATOR"] },
      { id: "alerts", label: "Alerts", icon: IconBell, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    ],
  },
  {
    title: "Manage",
    items: [
      { id: "stock", label: "Batch Tracking", icon: IconBox, roles: ["ADMIN", "STORAGE_MANAGER"] },
      { id: "analytics", label: "Analytics", icon: IconChart, roles: ["ADMIN", "STORAGE_MANAGER", "VIEWER"] },
      { id: "financials", label: "ROI & Savings", icon: IconCoins, roles: ["ADMIN", "STORAGE_MANAGER", "OPERATOR", "VIEWER"] },
    ],
  },
];

interface SidebarProps {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  hardware: HardwareStatus;
  role: UserRole;
}

export default function Sidebar({ activePage, setActivePage, hardware, role }: SidebarProps) {
  return (
    <aside className="w-72 bg-forest-950 bg-grain text-cream-100 flex flex-col justify-between shrink-0 h-screen sticky top-0 z-30 select-none">
      <div>
        <div className="px-6 pt-7 pb-6 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop shrink-0">
            <IconOnion width={24} height={24} strokeWidth={2} />
          </div>
          <div>
            <div className="font-display font-semibold text-[22px] leading-none tracking-tight">
              OnionGuard<span className="text-gold-400">-X</span>
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream-100/50 mt-1.5">
              Smart Onion Storage
            </div>
          </div>
        </div>

        <nav className="px-3 pb-4 space-y-5 overflow-y-auto" style={{ maxHeight: "calc(100vh - 260px)" }}>
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter((i) => i.roles.includes(role));
            if (items.length === 0) return null;
            return (
              <div key={group.title}>
                <div className="px-4 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-cream-100/35">
                  {group.title}
                </div>
                <div className="space-y-1">
                  {items.map((item) => {
                    const isActive = activePage === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActivePage(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`relative w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[15px] font-medium transition-all duration-150 ${
                          isActive
                            ? "bg-forest-800/90 text-cream-50 shadow-sm"
                            : "text-cream-100/60 hover:text-cream-50 hover:bg-forest-900/70"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-gold-400" />
                        )}
                        <Icon width={19} height={19} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="p-5">
        <div className="rounded-2xl bg-forest-900/80 border border-forest-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-cream-100/40">
              Sensor Network
            </span>
            <Badge tone="gold">{hardware.mode}</Badge>
          </div>

          <div className="space-y-2 pt-1 border-t border-forest-800 text-[13px]">
            <div className="flex justify-between">
              <span className="text-cream-100/45">Field node</span>
              <span className={`font-semibold ${hardware.esp32.connected ? "text-success-500" : "text-warning-500"}`}>
                {hardware.esp32.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-cream-100/45">Node zone</span>
              <span className="text-cream-100 font-semibold">{hardware.esp32.target_physical_zone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cream-100/45">Zones covered</span>
              <span className="text-cream-100 font-semibold">6 (A–F)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[12px] text-cream-100/40 pt-1">
            <StatusDot tone="success" pulse />
            <span>Wi-Fi · HTTP telemetry</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
