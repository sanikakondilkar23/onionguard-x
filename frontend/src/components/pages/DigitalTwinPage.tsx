import { ZoneData } from "../../data/simulation";

interface DigitalTwinPageProps {
  zones: ZoneData[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
}

export default function DigitalTwinPage({
  zones,
  selectedZoneId,
  onSelectZone,
  onNavigatePage,
  onApplyIntervention,
}: DigitalTwinPageProps) {
  const activeZone = zones.find((z) => z.id === selectedZoneId) || zones[3];
  const isPhysicalNode = activeZone.id === "ZONE-D";

  return (
    <div className="space-y-6 animate-fade-in font-sans text-gray-900 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 border border-gray-200 p-5 rounded-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>STORAGE DIGITAL TWIN</span>
            <span className="text-xs font-mono text-orange-500 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
              6 LOGICAL ZONES (1 PHYSICAL ESP32 NODE)
            </span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Where is the problem? 6 Software Digital Twin zones. Zone D connects to our ₹1,500 ESP32 physical proof-of-concept node.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-gray-500">EXHAUST FANS:</span>
          <span className="text-emerald-600 font-bold">RELAY CH1</span>
          <span className="text-gray-300">•</span>
          <span className="text-gray-500">VENT SHUTTER:</span>
          <span className="text-orange-500 font-bold">SERVO GPIO18</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <span className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
              FACILITY DIGITAL TWIN SPATIAL BLUEPRINT
            </span>
            <span className="text-[11px] font-mono text-amber-600 font-bold">
              ZONE D = PHYSICAL ESP32 NODE
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 relative">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-mono text-gray-500 flex items-center gap-2 bg-white/80 px-3 py-1 rounded-full border border-gray-200">
              <span>⬅️ MAIN AIRFLOW DUCT VENTILATION ➡️</span>
            </div>

            {zones.map((zone) => {
              const isSelected = zone.id === activeZone.id;
              const isCritical = zone.status === "Critical" || zone.risk_pct >= 70;
              const isWarning = zone.status === "Warning" || (zone.risk_pct >= 40 && zone.risk_pct < 70);
              const isPhysical = zone.id === "ZONE-D";

              return (
                <div
                  key={zone.id}
                  onClick={() => onSelectZone(zone.id)}
                  className={`mt-6 p-4 rounded-lg border transition-all cursor-pointer relative flex flex-col justify-between min-h-[170px] ${
                    isSelected
                      ? "ring-2 ring-orange-500 shadow-sm scale-[1.02] z-10"
                      : "hover:scale-[1.01]"
                  } ${
                    isCritical
                      ? "bg-red-50 border-red-200"
                      : isWarning
                      ? "bg-amber-50 border-amber-200"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-sm text-gray-900">{zone.id}</span>
                        {isPhysical && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-amber-50 text-amber-600 border border-amber-200">
                            ESP32
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                          isCritical
                            ? "bg-red-50 text-red-600 border border-red-200"
                            : isWarning
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                        }`}
                      >
                        {zone.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 truncate">{zone.name}</div>
                  </div>

                  <div className="my-2 flex items-baseline justify-between">
                    <span className="text-[11px] text-gray-500 font-mono">Spoilage Risk:</span>
                    <span
                      className={`text-2xl font-black font-mono ${
                        isCritical ? "text-red-600" : isWarning ? "text-amber-600" : "text-emerald-600"
                      }`}
                    >
                      {zone.risk_pct}%
                    </span>
                  </div>

                  <div className="pt-2 border-t border-gray-200 font-mono text-[10px] space-y-1">
                    <div className="flex justify-between text-gray-500">
                      <span>Temp / Hum:</span>
                      <span className="text-gray-900">{zone.temperature_c}°C | {zone.humidity_pct}%</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Airflow:</span>
                      <span className={zone.airflow === "LOW" ? "text-amber-600 font-bold" : "text-emerald-600"}>
                        {zone.airflow} (DERIVED)
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-400 pt-0.5 border-t border-gray-200/40">
                      <span>Source:</span>
                      <span className={isPhysical ? "text-amber-600 font-semibold" : "text-gray-500"}>
                        {isPhysical ? "LIVE ESP32" : "SIMULATED"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-gray-500 pt-2 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Healthy Zone (&lt;30%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Warning (30-65%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" /> Critical (&gt;65%)
              </span>
            </div>
            <span>Physical Node: ESP32 + DHT22 + Relay + Servo</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div>
                <h3 className="text-base font-bold text-gray-900 font-mono flex items-center gap-2">
                  <span>{activeZone.id} DETAILED TELEMETRY</span>
                </h3>
                <p className="text-xs text-gray-500">{activeZone.name}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                  isPhysicalNode
                    ? "bg-amber-50 text-amber-600 border border-amber-200"
                    : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                }`}
              >
                {isPhysicalNode ? "LIVE ESP32 NODE" : "SIMULATED ZONE"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Spoilage Risk</span>
                <span className="text-xl font-black text-red-600 mt-0.5 block">{activeZone.risk_pct}%</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Estimated Shelf Life</span>
                <span className="text-xl font-black text-orange-500 mt-0.5 block">{activeZone.shelf_life_days} DAYS</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Temperature</span>
                <span className="text-sm font-bold text-gray-900 mt-0.5 block">{activeZone.temperature_c}°C</span>
                <span className="text-[9px] text-emerald-600">{isPhysicalNode ? "LIVE ESP32" : "SIMULATED"}</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Humidity</span>
                <span className="text-sm font-bold text-red-600 mt-0.5 block">{activeZone.humidity_pct}%</span>
                <span className="text-[9px] text-emerald-600">{isPhysicalNode ? "LIVE ESP32" : "SIMULATED"}</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Airflow</span>
                <span className="text-sm font-bold text-amber-600 mt-0.5 block">{activeZone.airflow}</span>
                <span className="text-[9px] text-amber-600">DERIVED MODEL</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 block text-[10px]">Stock Weight</span>
                <span className="text-sm font-bold text-gray-900 mt-0.5 block">{activeZone.stock_kg} kg</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-gray-700 flex items-center gap-1.5">
                  <span>📷 VISUAL INSPECTION (CV SIMULATED)</span>
                </span>
                <span className="text-emerald-600 text-[10px]">ONLINE</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 bg-gray-50 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-500 block">Normal Appearance</span>
                  <span className="text-base font-bold text-emerald-600">{activeZone.camera_status.normal_pct}%</span>
                </div>
                <div className="p-2 bg-gray-50 rounded border border-gray-200 text-center">
                  <span className="text-[10px] text-gray-500 block">Abnormal Indicator</span>
                  <span className="text-base font-bold text-red-600">{activeZone.camera_status.abnormal_pct}%</span>
                </div>
              </div>

              <div className="space-y-1 text-[11px] font-mono">
                <span className="text-gray-500 block">Detected Indicators:</span>
                {activeZone.camera_status.indicators.map((ind, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-gray-700">
                    <span className="text-amber-600">•</span>
                    <span>{ind}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 p-3.5 rounded-lg space-y-1.5 text-xs font-mono">
              <span className="font-bold text-red-600 uppercase text-[10px] tracking-wider block">
                MAIN RISK FACTORS FOR {activeZone.id}:
              </span>
              <ul className="space-y-1 text-red-700 text-[11px]">
                <li>• High humidity retaining moisture in onion layers ({activeZone.humidity_pct}%)</li>
                <li>• Stagnant airflow (derived from fan/vent state)</li>
                <li>• Accelerated sprouting risk trajectory</li>
              </ul>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 flex gap-2">
            <button
              onClick={() => onNavigatePage("prediction")}
              className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-mono font-bold rounded-lg border border-gray-200"
            >
              PREDICTION →
            </button>
            <button
              onClick={onApplyIntervention}
              className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-mono font-bold rounded-lg shadow-md"
            >
              APPLY ACTION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
