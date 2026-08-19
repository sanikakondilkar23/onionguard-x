import { useState } from "react";
import { WhatIfResponse, WhatIfScenario } from "../../api/client";
import { ZoneData } from "../../data/simulation";

interface WhatIfPageProps {
  whatif: WhatIfResponse | null;
  zone: ZoneData;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: (actionType?: string) => void;
}

export default function WhatIfPage({
  whatif,
  zone,
  onNavigatePage,
  onApplyIntervention,
}: WhatIfPageProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("fan_vent");

  const scenarios: WhatIfScenario[] = whatif?.scenarios || [
    { id: "no_action", name: "No Action", predicted_risk_pct: 94, impact: "+7% Risk Increase" },
    { id: "fan_only", name: "Fan ON Only", predicted_risk_pct: 31, impact: "-56% Risk Reduction" },
    { id: "fan_vent", name: "Fan + Ventilation", predicted_risk_pct: 18, impact: "-69% Risk Reduction", optimal: true },
    { id: "delayed_action", name: "Delayed Action (12h)", predicted_risk_pct: 69, impact: "-18% Partial Benefit" },
    { id: "monitoring_only", name: "Increased Monitoring", predicted_risk_pct: 72, impact: "-15% Slight Benefit" },
  ];

  const currentRisk = zone.risk_pct;
  const activeScenario = scenarios.find((s) => s.id === selectedScenarioId) || scenarios[2];

  return (
    <div className="space-y-6 animate-fade-in font-sans text-gray-900 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200 p-5 rounded-xl">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>WHAT-IF INTERVENTION SIMULATOR</span>
            <span className="text-xs font-mono text-orange-500 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
              DECISION SIMULATION ENGINE
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            What happens if we intervene? Compare potential operational actions before modifying physical actuators.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-gray-400">ZONE:</span>
          <span className="text-orange-500 font-bold">{zone.id}</span>
          <span className="text-gray-200">•</span>
          <span className="text-gray-400">CURRENT RISK:</span>
          <span className="text-red-500 font-bold">{currentRisk}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <span className="text-xs font-mono font-bold text-gray-600 uppercase tracking-wider">
              INTERVENTION SCENARIOS COMPARISON
            </span>
            <span className="text-[11px] font-mono text-emerald-600 font-bold">
              AI RECOMMENDATION: FAN + VENTILATION
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {scenarios.map((sc) => {
              const isSelected = sc.id === selectedScenarioId;
              const isOptimal = sc.optimal;
              const isWorst = sc.id === "no_action";

              return (
                <div
                  key={sc.id}
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`p-4 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-white border-orange-500 ring-1 ring-orange-200 shadow-sm"
                      : "bg-gray-50 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm">{sc.name}</span>
                      {isOptimal && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 font-bold">
                          ★ AI OPTIMAL CHOICE
                        </span>
                      )}
                      {isWorst && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-50 text-red-500 border border-red-200">
                          HIGH LOSS RISK
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-500">{sc.impact}</div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block">Predicted Risk</span>
                    <span
                      className={`text-xl font-black ${
                        isOptimal ? "text-emerald-600" : isWorst ? "text-red-500" : "text-amber-600"
                      }`}
                    >
                      {sc.predicted_risk_pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 bg-white rounded-lg border border-gray-200 space-y-3 font-mono text-xs">
            <div className="text-gray-500 text-xs font-bold uppercase">
              RISK IMPACT COMPARISON GRAPH
            </div>
            <div className="space-y-2">
              {scenarios.map((sc) => (
                <div key={sc.id} className="space-y-1">
                  <div className="flex justify-between text-[11px] text-gray-600">
                    <span>{sc.name}</span>
                    <span className={sc.optimal ? "text-emerald-600 font-bold" : "text-gray-500"}>
                      {sc.predicted_risk_pct}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sc.optimal ? "bg-emerald-500" : sc.id === "no_action" ? "bg-red-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${sc.predicted_risk_pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4 font-mono text-xs">
            <div className="pb-3 border-b border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 uppercase">SCENARIO EVALUATION</h3>
              <p className="text-xs text-gray-500 mt-0.5">{activeScenario.name}</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Current Risk:</span>
                <span className="text-red-500 font-bold">{currentRisk}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Simulated Outcome:</span>
                <span className="text-emerald-600 font-bold">{activeScenario.predicted_risk_pct}%</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-gray-200">
                <span className="text-gray-500">Net Difference:</span>
                <span className="text-emerald-600 font-black text-sm">
                  -{currentRisk - activeScenario.predicted_risk_pct}% Points
                </span>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg space-y-2">
              <div className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1.5">
                <span>★ AI RECOMMENDS: FAN + VENTILATION</span>
              </div>
              <p className="text-[11px] text-emerald-700">
                {whatif?.reason || "Lowest predicted spoilage risk (18%) and fastest humidity dissipation."}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => onApplyIntervention("FAN_VENT")}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-mono text-xs font-bold rounded-xl shadow-lg active:scale-95 transition-all"
            >
              APPLY ACTION (FAN + VENTILATION)
            </button>
            <button
              onClick={() => onNavigatePage("control")}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-mono text-xs rounded-xl border border-gray-200"
            >
              GO TO CONTROL CENTER →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
