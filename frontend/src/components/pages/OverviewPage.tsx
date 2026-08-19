import { SystemOverview, ZoneData } from "../../data/simulation";

interface OverviewPageProps {
  overview: SystemOverview;
  zones: ZoneData[];
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
}

export default function OverviewPage({
  overview,
  zones,
  onSelectZone,
  onNavigatePage,
  onApplyIntervention,
}: OverviewPageProps) {
  const zoneD = zones.find((z) => z.id === "ZONE-D") || zones[3];

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-widest">
              Facility Command Center
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-600">SYSTEM ONLINE</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            ONION<span className="text-orange-500">GUARD</span>-X
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-xl">
            One ₹1,500 ESP32 node proving a 6-zone Digital Twin with predictive risk and automated climate intervention.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigatePage("what_if")}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold transition-colors"
          >
            ⚡ What-If
          </button>
          <button
            onClick={onApplyIntervention}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold shadow-md shadow-orange-500/20 transition-colors"
          >
            + Apply Action
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Stock", value: `${overview.total_stock_kg.toLocaleString()} kg`, color: "text-gray-900" },
          { label: "Healthy", value: `${overview.healthy_kg.toLocaleString()} kg`, color: "text-emerald-600" },
          { label: "At Risk", value: `${overview.at_risk_kg.toLocaleString()} kg`, color: "text-amber-600" },
          { label: "Critical", value: `${overview.critical_kg.toLocaleString()} kg`, color: "text-red-600" },
          { label: "Facility Health", value: `${overview.facility_health_pct}%`, color: "text-orange-500" },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-gray-200 p-4 rounded-xl">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">{kpi.label}</div>
            <div className={`text-xl font-black mt-1 font-mono ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-900">
            Storage Digital Twin
            <span className="ml-2 text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              6 zones
            </span>
          </h3>
          <button
            onClick={() => onNavigatePage("digital_twin")}
            className="text-xs text-orange-500 hover:text-orange-600 font-medium"
          >
            Full layout →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {zones.map((zone) => {
            const isCrit = zone.risk_pct >= 70;
            const isWarn = zone.risk_pct >= 40 && zone.risk_pct < 70;
            const isPhys = zone.id === "ZONE-D";

            return (
              <div
                key={zone.id}
                onClick={() => { onSelectZone(zone.id); onNavigatePage("digital_twin"); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                  isCrit
                    ? "bg-red-50 border-red-200 hover:border-red-300"
                    : isWarn
                    ? "bg-amber-50/50 border-amber-200 hover:border-amber-300"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-gray-900">{zone.id}</span>
                    {isPhys && (
                      <span className="text-[9px] font-mono bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                        ESP32
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isCrit ? "bg-red-100 text-red-700" : isWarn ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                  }`}>
                    {zone.status}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-gray-400">Spoilage Risk</span>
                  <span className={`text-2xl font-black font-mono ${
                    isCrit ? "text-red-600" : isWarn ? "text-amber-600" : "text-emerald-600"
                  }`}>
                    {zone.risk_pct}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 pt-3 border-t border-gray-200 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Temp</span>
                    <span className="text-gray-700 font-medium">{zone.temperature_c}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Hum</span>
                    <span className="text-gray-700 font-medium">{zone.humidity_pct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Airflow</span>
                    <span className={`font-medium ${zone.airflow === "LOW" ? "text-amber-600" : "text-emerald-600"}`}>
                      {zone.airflow}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Stock</span>
                    <span className="text-gray-700 font-medium">{zone.stock_kg} kg</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900">Zone D — Live Conditions</h3>
            <span className="text-[10px] font-mono bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-200">
              ESP32
            </span>
          </div>
          <div className="space-y-2.5">
            {[
              { label: "Temperature", value: `${zoneD.temperature_c}°C`, sub: "LIVE DHT22", warn: false },
              { label: "Humidity", value: `${zoneD.humidity_pct}%`, sub: "HIGH RISK", warn: true },
              { label: "Airflow", value: zoneD.airflow, sub: "DERIVED", warn: zoneD.airflow === "LOW" },
              { label: "Moisture", value: zoneD.moisture, sub: "ESTIMATED", warn: false },
            ].map((row, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-xs text-gray-500">{row.label}</div>
                  <div className="text-[10px] text-gray-300 font-mono">{row.sub}</div>
                </div>
                <span className={`text-sm font-bold font-mono ${row.warn ? "text-red-600" : "text-gray-800"}`}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">AI Prediction & Decision</h3>
            <span className="text-[10px] font-mono bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200">
              PREDICTIVE
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-[10px] text-gray-400 font-mono">Spoilage Risk</div>
              <div className="text-2xl font-black text-red-600 font-mono mt-0.5">{overview.overall_spoilage_risk_pct}%</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-[10px] text-gray-400 font-mono">Trajectory</div>
              <div className="text-lg font-bold text-red-600 font-mono mt-0.5">{overview.risk_trajectory}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-[10px] text-gray-400 font-mono">Shelf Life</div>
              <div className="text-2xl font-black text-orange-500 font-mono mt-0.5">{overview.estimated_shelf_life_days}d</div>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-bold text-red-700 font-mono uppercase">
                Alert: {overview.priority_alert}
              </span>
            </div>
            <p className="text-xs text-red-600/80">
              High humidity (82%) and stagnant airflow in Zone D. Sprouting risk within 24h without intervention.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold text-amber-700 uppercase">AI Recommends</div>
              <div className="text-sm font-bold text-gray-900 mt-0.5">{overview.ai_recommendation.action}</div>
              <div className="text-xs text-gray-500 mt-0.5">
                Expected: <span className="text-emerald-600 font-bold">{overview.ai_recommendation.expected_risk_reduction}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigatePage("what_if")}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold"
              >
                Simulate
              </button>
              <button
                onClick={onApplyIntervention}
                className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold shadow-md shadow-orange-500/20"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
