import { PredictionResponse } from "../../api/client";
import { ZoneData } from "../../data/simulation";

interface PredictionPageProps {
  prediction: PredictionResponse | null;
  zone: ZoneData;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
}

export default function PredictionPage({
  prediction,
  zone,
  onNavigatePage,
  onApplyIntervention,
}: PredictionPageProps) {
  const currentRisk = zone.risk_pct;
  const p6 = prediction?.predictions.plus_6h ?? Math.min(99, currentRisk + 4);
  const p12 = prediction?.predictions.plus_12h ?? Math.min(99, currentRisk + 7);
  const p24 = prediction?.predictions.plus_24h ?? Math.min(99, currentRisk + 9);

  const factors = prediction?.explainable_risk_factors || [
    { factor: "Humidity", contribution_pct: 32, level: "HIGH CONTRIBUTION" },
    { factor: "Airflow (Derived)", contribution_pct: 27, level: "HIGH CONTRIBUTION" },
    { factor: "Temperature", contribution_pct: 18, level: "MEDIUM CONTRIBUTION" },
    { factor: "Risk Trend", contribution_pct: 13, level: "MEDIUM CONTRIBUTION" },
    { factor: "Visual Condition", contribution_pct: 10, level: "CONTRIBUTION" },
  ];

  return (
    <div className="space-y-6 animate-fade-in font-sans text-gray-700 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
        <div>
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <span>AI PREDICTION & TRAJECTORY</span>
            <span className="text-xs font-mono text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
              PREDICTIVE RISK ENGINE
            </span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            What will happen? Predictive deterioration forecasting over +6h, +12h, and +24h time horizons.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-gray-500">TARGET BAY:</span>
          <span className="text-orange-600 font-bold">{zone.id} ({zone.id === "ZONE-D" ? "ESP32 NODE" : "SIMULATED"})</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <span className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
              SPOILAGE RISK TRAJECTORY (+24 HOUR FORECAST)
            </span>
            <span className="text-[11px] font-mono text-red-500 font-bold">
              ESTIMATED SHELF LIFE: {zone.shelf_life_days} DAYS
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
              <span className="text-[10px] text-gray-500 block uppercase">CURRENT RISK</span>
              <span className="text-2xl font-black text-red-600">{currentRisk}%</span>
              <span className="text-[10px] text-gray-400 block pt-1">NOW</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
              <span className="text-[10px] text-gray-500 block uppercase">+6 HOURS</span>
              <span className="text-2xl font-black text-red-600">{p6}%</span>
              <span className="text-[10px] text-red-500 block pt-1">+{p6 - currentRisk}% Increase</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
              <span className="text-[10px] text-gray-500 block uppercase">+12 HOURS</span>
              <span className="text-2xl font-black text-red-600">{p12}%</span>
              <span className="text-[10px] text-red-500 block pt-1">+{p12 - currentRisk}% Increase</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
              <span className="text-[10px] text-gray-500 block uppercase">+24 HOURS</span>
              <span className="text-2xl font-black text-red-600">{p24}%</span>
              <span className="text-[10px] text-red-500 block pt-1">CRITICAL THRESHOLD</span>
            </div>
          </div>

          <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between text-xs font-mono text-gray-500">
              <span>PREDICTED DETERIORATION CURVE</span>
              <span>THRESHOLD: 65% (CRITICAL)</span>
            </div>
            <div className="space-y-2">
              {[
                { label: "NOW", val: currentRisk, col: "bg-orange-500" },
                { label: "+6 HOURS", val: p6, col: "bg-orange-500" },
                { label: "+12 HOURS", val: p12, col: "bg-orange-500" },
                { label: "+24 HOURS", val: p24, col: "bg-orange-500" },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between text-[11px] text-gray-600">
                    <span>{item.label}</span>
                    <span>{item.val}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.col}`}
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
            <div className="space-y-0.5 text-xs font-mono">
              <span className="font-bold text-amber-700">SIMULATE PROPOSED INTERVENTION</span>
              <p className="text-gray-500 text-[11px]">
                Test how Fan + Ventilation intervention reverses the risk curve to 18%
              </p>
            </div>
            <button
              onClick={() => onNavigatePage("what_if")}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-mono text-xs font-bold rounded-lg shadow"
            >
              WHAT-IF SIMULATOR →
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-3 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-900 font-mono uppercase tracking-wider">
                WHY IS RISK INCREASING?
              </h3>
              <p className="text-xs text-gray-500">Explainable AI feature weight contributions</p>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {factors.map((item, idx) => (
                <div key={idx} className="bg-gray-50 p-3.5 rounded-lg border border-gray-200 space-y-1.5">
                  <div className="flex items-center justify-between text-gray-700">
                    <span className="font-bold">{item.factor}</span>
                    <span className="text-orange-600 font-bold">{item.contribution_pct}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-orange-500 h-full rounded-full"
                      style={{ width: `${item.contribution_pct * 2.5}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>IMPACT:</span>
                    <span className="text-amber-600 font-semibold">{item.level}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-[10px] font-mono text-gray-500 space-y-1">
              <span className="text-gray-600 font-bold block">MODEL TRANSPARENCY DISCLOSURE:</span>
              <p>
                Physics-informed predictive risk simulation model. Architecture ready for trained ML model replacement.
              </p>
            </div>
          </div>

          <button
            onClick={onApplyIntervention}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-mono text-xs font-bold rounded-xl shadow-lg"
          >
            APPLY RECOMMENDED ACTION
          </button>
        </div>
      </div>
    </div>
  );
}
