import { useMemo } from "react";
import { ZoneData } from "../../data/simulation";
import { buildDerivedAlertForZone, formatLocalTime, AlertLevel } from "../../data/alerting";

interface AlertCenterPageProps {
  zones: ZoneData[];
  acknowledgedByZoneId: Record<string, boolean>;
  onViewZone: (zoneId: string) => void;
  onAcknowledge: (zoneId: string) => void;
  onApplyAction: (zoneId: string) => void;
}

function alertColor(level: AlertLevel, part: "bg" | "text" | "border") {
  if (part === "bg") {
    if (level === "CRITICAL") return "bg-red-50";
    if (level === "AT_RISK") return "bg-amber-50";
    if (level === "WARNING") return "bg-amber-50";
    return "bg-emerald-50";
  }
  if (part === "text") {
    if (level === "CRITICAL") return "text-red-600";
    if (level === "AT_RISK") return "text-amber-600";
    if (level === "WARNING") return "text-amber-600";
    return "text-emerald-600";
  }
  if (level === "CRITICAL") return "border-red-200";
  if (level === "AT_RISK") return "border-amber-200";
  if (level === "WARNING") return "border-amber-200";
  return "border-emerald-200";
}

function levelDisplay(level: AlertLevel) {
  return level === "AT_RISK" ? "AT RISK" : level;
}

export default function AlertCenterPage({
  zones,
  acknowledgedByZoneId,
  onViewZone,
  onAcknowledge,
  onApplyAction,
}: AlertCenterPageProps) {
  const alerts = useMemo(() => {
    const now = new Date();
    return zones
      .map((z) => {
        const d = buildDerivedAlertForZone(z);
        return { ...d, time: formatLocalTime(now), ack: !!acknowledgedByZoneId[z.id] };
      })
      .sort((a, b) => {
        const ord: Record<AlertLevel, number> = { CRITICAL: 4, AT_RISK: 3, WARNING: 2, NORMAL: 1 };
        return ord[b.level] - ord[a.level];
      });
  }, [zones, acknowledgedByZoneId]);

  const critCount = alerts.filter((a) => a.level === "CRITICAL").length;
  const warnCount = alerts.filter((a) => a.level !== "NORMAL" && a.level !== "CRITICAL").length;

  return (
    <div className="pb-10 space-y-5 font-sans text-gray-700">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900">Alert Center</h1>
          <p className="text-xs text-gray-500 mt-1 max-w-md">
            Live zone alerts. Derived from current sensor telemetry — not stored in a database.
          </p>
        </div>
        <div className="flex gap-3 text-[11px] font-mono shrink-0">
          {critCount > 0 && (
            <span className="text-red-600 font-bold">{critCount} critical</span>
          )}
          {warnCount > 0 && (
            <span className="text-amber-600">{warnCount} warning</span>
          )}
        </div>
      </div>
      <div className="h-px bg-gray-200" />

      <div className="space-y-2">
        {alerts.map((a) => {
          const borderColor = a.level === "CRITICAL" ? "border-l-red-500" : a.level === "AT_RISK" ? "border-l-amber-500" : a.level === "WARNING" ? "border-l-amber-500" : "border-l-emerald-500";
          return (
            <div
              key={a.zone_id}
              className={`border-l-[3px] ${borderColor} bg-white rounded-r-lg p-4 ring-1 ring-gray-200 transition-colors hover:bg-gray-50`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-sm text-gray-900">{a.zone_id}</span>
                  <span className={`inline-block px-2 py-[1px] rounded text-[10px] font-mono font-bold border ${alertColor(a.level, "bg")} ${alertColor(a.level, "text")} ${alertColor(a.level, "border")}`}>
                    {a.ack ? "ACKNOWLEDGED" : levelDisplay(a.level)}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-gray-400">{a.time}</span>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-xs font-mono">
                <span className="text-gray-500">{a.problem}</span>
                <span className="text-gray-700 font-bold">
                  Risk <span className={alertColor(a.level, "text")}>{a.risk_pct}%</span>
                </span>
              </div>

              <p className="mt-1.5 text-[11px] text-gray-500 leading-relaxed">
                {a.reason}
              </p>

              <div className="mt-2 text-[11px] font-mono text-gray-500">
                <span className="text-gray-400 uppercase text-[9px] tracking-wider">Action:</span>{" "}
                {a.recommended_action}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => onViewZone(a.zone_id)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded text-[11px] font-mono font-medium transition-colors"
                >
                  View zone
                </button>
                <button
                  onClick={() => onAcknowledge(a.zone_id)}
                  disabled={a.ack}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-200 rounded text-[11px] font-mono font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  Acknowledge
                </button>
                <button
                  onClick={() => onApplyAction(a.zone_id)}
                  className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded text-[11px] font-mono font-bold shadow-sm transition-colors"
                >
                  Apply action
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
