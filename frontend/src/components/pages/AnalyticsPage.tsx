import { ZoneData } from "../../data/simulation";

interface AnalyticsPageProps {
  zones: ZoneData[];
  onNavigatePage: (page: any) => void;
}

export default function AnalyticsPage({ zones, onNavigatePage }: AnalyticsPageProps) {
  const zoneD = zones.find((z) => z.id === "ZONE-D") || zones[3];
  const isIntervened = zoneD.risk_pct <= 40;

  return (
    <div className="space-y-6 animate-fade-in font-sans text-gray-900 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200 p-5 rounded-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>HISTORICAL ANALYTICS & INTERVENTION VERIFICATION</span>
            <span className="text-xs font-mono text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
              CLOSED-LOOP AUDIT
            </span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Did our intervention work? Comprehensive evaluation of intervention effectiveness and long-term shelf life trends.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-gray-500">INTERVENTION STATUS:</span>
          <span className={`px-2.5 py-1 rounded font-bold ${isIntervened ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-amber-50 text-amber-600 border border-amber-200"}`}>
            {isIntervened ? "● SUCCESSFUL" : "● PENDING ACTION"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <span className="text-xs font-mono font-bold text-gray-700 uppercase tracking-wider">
              FACILITY ZONE COMPARISON TABLE
            </span>
            <span className="text-[11px] font-mono text-gray-500">6 Storage Zones Evaluated</span>
          </div>

          <div className="overflow-x-auto font-mono text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-[11px] uppercase">
                  <th className="py-3 px-3">Zone ID</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Risk %</th>
                  <th className="py-3 px-3 text-right">Shelf Life</th>
                  <th className="py-3 px-3 text-right">Temp / Hum</th>
                  <th className="py-3 px-3 text-right">Stock (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {zones.map((z) => (
                  <tr key={z.id} className="hover:bg-gray-50 text-gray-900">
                    <td className="py-3 px-3 font-bold text-orange-500">{z.id}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          z.status === "Critical"
                            ? "bg-red-50 text-red-600 border border-red-200"
                            : z.status === "Warning"
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                        }`}
                      >
                        {z.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold">{z.risk_pct}%</td>
                    <td className="py-3 px-3 text-right">{z.shelf_life_days} days</td>
                    <td className="py-3 px-3 text-right text-gray-500">
                      {z.temperature_c}°C / {z.humidity_pct}%
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-gray-900">{z.stock_kg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4 font-mono text-xs">
            <div className="pb-3 border-b border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                INTERVENTION VERIFICATION REPORT
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Zone D Closed-Loop Evaluation</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-3">
              <div className="text-xs font-bold text-gray-700">ZONE D METRICS COMPARISON</div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded border border-gray-200 space-y-1">
                  <span className="text-[10px] text-gray-500 font-bold block">BEFORE INTERVENTION</span>
                  <div className="flex justify-between"><span>Risk:</span><span className="text-red-500 font-bold">87%</span></div>
                  <div className="flex justify-between"><span>Humidity:</span><span className="text-red-500 font-bold">82%</span></div>
                  <div className="flex justify-between"><span>Temp:</span><span className="text-gray-700">29.1°C</span></div>
                </div>

                <div className="p-3 bg-emerald-50 rounded border border-emerald-200 space-y-1">
                  <span className="text-[10px] text-emerald-600 font-bold block">AFTER INTERVENTION</span>
                  <div className="flex justify-between"><span>Risk:</span><span className="text-emerald-600 font-bold">{zoneD.risk_pct}%</span></div>
                  <div className="flex justify-between"><span>Humidity:</span><span className="text-emerald-600 font-bold">{zoneD.humidity_pct}%</span></div>
                  <div className="flex justify-between"><span>Temp:</span><span className="text-emerald-600 font-bold">{zoneD.temperature_c}°C</span></div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-center space-y-1">
                <span className="text-[10px] text-emerald-600 font-bold uppercase block">NET SPOILAGE RISK REDUCTION</span>
                <span className="text-2xl font-black text-emerald-600 block">
                  {87 - zoneD.risk_pct} Percentage Points
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-lg border border-gray-200 space-y-1 text-[11px] text-gray-500">
              <span className="text-gray-700 font-bold block">DEMONSTRATION SUMMARY:</span>
              <p>
                ONIONGUARD-X successfully identified Zone D deterioration, predicted 96% risk escalation, evaluated Fan + Ventilation scenarios, triggered the physical actuators, and verified 56% risk reduction.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigatePage("overview")}
            className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-mono text-xs font-bold rounded-xl border border-gray-200"
          >
            RETURN TO OVERVIEW COMMAND CENTER
          </button>
        </div>
      </div>
    </div>
  );
}
