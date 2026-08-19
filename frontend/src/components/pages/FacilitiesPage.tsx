import { useMemo, useState } from "react";
import { ZoneData } from "../../data/simulation";
import { getAlertLevel, AlertLevel } from "../../data/alerting";

interface FacilitiesPageProps {
  zones: ZoneData[];
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
}

type Chamber = { id: string; name: string; zoneIds: string[] };
type Warehouse = { id: string; name: string; chambers: Chamber[] };

const FACILITIES: Warehouse[] = [
  {
    id: "WH-01",
    name: "Warehouse 01",
    chambers: [
      { id: "CH-A", name: "Chamber A", zoneIds: ["ZONE-A", "ZONE-B", "ZONE-C"] },
      { id: "CH-B", name: "Chamber B", zoneIds: ["ZONE-D", "ZONE-E", "ZONE-F"] },
    ],
  },
];

function riskBadge(level: AlertLevel) {
  const labels: Record<AlertLevel, string> = { CRITICAL: "CRIT", AT_RISK: "AT RISK", WARNING: "WARN", NORMAL: "OK" };
  const colors: Record<AlertLevel, string> = {
    CRITICAL: "bg-red-50 text-red-600",
    AT_RISK: "bg-amber-50 text-amber-600",
    WARNING: "bg-amber-50 text-amber-600",
    NORMAL: "bg-emerald-50 text-emerald-600",
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${colors[level]}`}>
      {labels[level]}
    </span>
  );
}

export default function FacilitiesPage({ zones, onSelectZone, onNavigatePage }: FacilitiesPageProps) {
  const [selectedChamber, setSelectedChamber] = useState<string>("CH-A");

  const zoneMap = useMemo(() => {
    const m = new Map<string, ZoneData>();
    zones.forEach((z) => m.set(z.id, z));
    return m;
  }, [zones]);

  const chamberStats = useMemo(() => {
    return FACILITIES[0].chambers.map((ch) => {
      const chZones = ch.zoneIds.map((id) => zoneMap.get(id)).filter(Boolean) as ZoneData[];
      const avgRisk = chZones.length ? chZones.reduce((s, z) => s + z.risk_pct, 0) / chZones.length : 0;
      const totalStock = chZones.reduce((s, z) => s + z.stock_kg, 0);
      return { ...ch, avgRisk, totalStock, level: getAlertLevel(avgRisk), zones: chZones };
    });
  }, [zoneMap]);

  const active = chamberStats.find((c) => c.id === selectedChamber) || chamberStats[0];
  const worst = chamberStats.reduce((w, c) => (c.avgRisk > w.avgRisk ? c : w), chamberStats[0]);

  return (
    <div className="pb-10 font-sans text-gray-900">
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-black text-gray-900 tracking-tight">Multi-Warehouse / Chamber</h1>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Management layer on top of the existing 6-zone Digital Twin — no changes to twin logic.
            </p>
          </div>
          <div className="text-right text-[11px] font-mono">
            <div className="text-gray-400">Total warehouse stock</div>
            <div className="text-gray-900 font-bold text-base">
              {zones.reduce((s, z) => s + z.stock_kg, 0).toLocaleString()} <span className="text-gray-400 font-normal">kg</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-3">
              Facility tree
            </div>
            <div className="pl-0 mb-2">
              <div className="text-xs font-bold text-gray-900">{FACILITIES[0].name}</div>
            </div>
            <div className="pl-3 border-l border-gray-300 space-y-1">
              {chamberStats.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChamber(ch.id)}
                  className={`w-full text-left px-2.5 py-2 rounded text-xs font-mono transition-colors ${
                    ch.id === selectedChamber
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  <span className="font-bold">{ch.name}</span>
                  <span className="ml-1.5 text-[10px] text-gray-400">
                    avg {ch.avgRisk.toFixed(0)}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-red-50 rounded-lg border border-red-300 p-4">
            <div className="text-[10px] font-mono font-bold text-red-600/80 uppercase tracking-widest mb-2">
              Worst chamber
            </div>
            <div className="text-sm font-bold text-gray-900">{worst.name}</div>
            <div className="text-xs font-mono text-gray-500 mt-1">
              avg risk <span className="text-red-600 font-bold">{worst.avgRisk.toFixed(0)}%</span>
            </div>
            <div className="mt-2">{riskBadge(worst.level)}</div>
          </div>
        </div>

        <div className="lg:col-span-9 space-y-5">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-3">
              Compare chambers
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {chamberStats.map((ch) => (
                <div
                  key={ch.id}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    ch.id === selectedChamber
                      ? "border-orange-300 bg-orange-50/30"
                      : "border-gray-200 bg-gray-50 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedChamber(ch.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-900">{ch.name}</span>
                    {riskBadge(ch.level)}
                  </div>
                  <div className="mt-1.5 text-[11px] font-mono text-gray-400 space-y-0.5">
                    <div>avg risk <span className="text-gray-700 font-medium">{ch.avgRisk.toFixed(0)}%</span></div>
                    <div>stock <span className="text-gray-700 font-medium">{ch.totalStock.toLocaleString()} kg</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  Zones in {active.name}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">Click to jump to the Digital Twin view</div>
              </div>
              <span className="text-[10px] font-mono text-gray-400">{active.zones.length} zones</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {active.zones.map((z) => {
                const lvl = getAlertLevel(z.risk_pct);
                const borderClr = lvl === "CRITICAL" ? "border-red-300" : lvl === "AT_RISK" ? "border-amber-300" : lvl === "WARNING" ? "border-amber-300" : "border-gray-200";
                return (
                  <button
                    key={z.id}
                    onClick={() => {
                      onSelectZone(z.id);
                      onNavigatePage("digital_twin");
                    }}
                    className={`text-left p-3.5 rounded-lg border ${borderClr} bg-gray-50 hover:bg-gray-100 transition-colors group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-gray-900 group-hover:text-orange-600 transition-colors">{z.id}</span>
                      {riskBadge(lvl)}
                    </div>
                    <div className="mt-2 text-[11px] font-mono text-gray-400 space-y-0.5">
                      <div>risk <span className="text-gray-700 font-medium">{z.risk_pct}%</span></div>
                      <div>stock <span className="text-gray-700 font-medium">{z.stock_kg.toLocaleString()} kg</span></div>
                      <div>temp <span className="text-gray-700 font-medium">{z.temperature_c}°C</span></div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
