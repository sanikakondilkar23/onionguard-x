import { useEffect, useRef, useState } from "react";
import { IconBell } from "./icons";

export type NotificationLevel = "CRITICAL" | "WARNING" | "RESOLVED";

export interface NotificationItem {
  zoneId: string;
  warehouse: string;
  room: string;
  level: NotificationLevel;
  problem: string;
  recommendedAction: string;
  riskPct: number;
  timestamp: number;
  acknowledged: boolean;
}

interface NotificationBellProps {
  notifications: NotificationItem[];
  onAcknowledge: (zoneId: string) => void;
  onViewFanSettings: (zoneId: string) => void;
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const levelStyle: Record<NotificationLevel, { bar: string; dot: string; label: string }> = {
  CRITICAL: { bar: "border-l-critical-500", dot: "bg-critical-500", label: "Critical" },
  WARNING: { bar: "border-l-warning-500", dot: "bg-warning-500", label: "Warning" },
  RESOLVED: { bar: "border-l-success-400", dot: "bg-success-500", label: "Resolved" },
};

export default function NotificationBell({ notifications, onAcknowledge, onViewFanSettings }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter(
    (n) => n.level !== "RESOLVED" && !n.acknowledged
  ).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors duration-150 ${
          open
            ? "bg-forest-50 border-forest-200 text-forest-700"
            : "bg-white border-cream-300 text-charcoal-600 hover:text-charcoal-900 hover:border-forest-300"
        }`}
      >
        <IconBell width={18} height={18} />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-critical-500 text-cream-50 text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[400px] max-w-[calc(100vw-2rem)] bg-cream-50 rounded-2xl border border-cream-300/80 shadow-lift z-50 overflow-hidden animate-scale-in">
          <div className="px-5 py-4 border-b border-cream-200 flex items-center justify-between">
            <span className="font-display font-semibold text-[16px] text-charcoal-900">Notifications</span>
            <span
              className={`text-[12px] font-bold px-2 py-0.5 rounded-full ${
                unread > 0 ? "bg-critical-100 text-critical-700" : "bg-success-100 text-success-700"
              }`}
            >
              {unread > 0 ? `${unread} need attention` : "All clear"}
            </span>
          </div>

          <div className="max-h-[420px] overflow-y-auto p-2.5 space-y-1.5">
            {notifications.length === 0 && (
              <p className="text-[14px] text-charcoal-500 text-center py-8">
                No alerts right now — all rooms are within safe limits.
              </p>
            )}

            {notifications.map((n) => {
              const s = levelStyle[n.level];
              return (
                <div key={`${n.zoneId}-${n.level}`} className={`bg-white rounded-xl border border-cream-200 border-l-4 ${s.bar} px-4 py-3.5`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`w-2 h-2 rounded-full ${s.dot} ${n.level === "CRITICAL" ? "animate-pulse" : ""}`} />
                        <span className="font-bold text-[15px] text-charcoal-900">{n.warehouse}</span>
                        <span className="text-charcoal-300">·</span>
                        <span className="font-bold text-[15px] text-charcoal-900">{n.room}</span>
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            n.level === "CRITICAL"
                              ? "bg-critical-50 text-critical-600"
                              : n.level === "WARNING"
                              ? "bg-warning-50 text-warning-700"
                              : "bg-success-50 text-success-600"
                          }`}
                        >
                          {s.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[13.5px] font-semibold text-charcoal-800 leading-snug">{n.problem}</p>
                      <p className="mt-0.5 text-[12.5px] text-charcoal-500 leading-snug">{n.recommendedAction}</p>
                    </div>
                    <span className="text-[11.5px] font-semibold text-charcoal-400 tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                      {fmtTime(n.timestamp)}
                    </span>
                  </div>

                  {n.level !== "RESOLVED" && (
                    <div className="mt-3 pt-3 border-t border-cream-200 flex items-center gap-2">
                      <button
                        onClick={() => {
                          onAcknowledge(n.zoneId);
                        }}
                        disabled={n.acknowledged}
                        className={`text-[13px] font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                          n.acknowledged
                            ? "bg-cream-100 text-charcoal-400 border-cream-200 cursor-default"
                            : "bg-warning-50 text-warning-700 border-warning-100 hover:bg-warning-100"
                        }`}
                      >
                        {n.acknowledged ? "Acknowledged ✓" : "Acknowledge"}
                      </button>
                      <button
                        onClick={() => {
                          setOpen(false);
                          onViewFanSettings(n.zoneId);
                        }}
                        className="text-[13px] font-bold px-3 py-1.5 rounded-lg bg-forest-700 text-cream-50 hover:bg-forest-800 transition-colors"
                      >
                        View Fan Settings
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
