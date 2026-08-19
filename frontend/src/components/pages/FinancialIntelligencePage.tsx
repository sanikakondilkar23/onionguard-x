import { useMemo, useState } from "react";
import { SystemOverview, ZoneData } from "../../data/simulation";

interface FinancialIntelligencePageProps {
  overview: SystemOverview;
  zones: ZoneData[];
}

function inr(n: number) {
  try { return `₹${n.toLocaleString("en-IN")}`; } catch { return `₹${Math.round(n)}`; }
}

export default function FinancialIntelligencePage({ overview, zones }: FinancialIntelligencePageProps) {
  const [unitCost, setUnitCost] = useState(85);
  const [lossFactor, setLossFactor] = useState(0.294);
  const [preventedFrac, setPreventedFrac] = useState(0.625);
  const [baseEnergy, setBaseEnergy] = useState(500);
  const [fanCost, setFanCost] = useState(2000);
  const [ventCost, setVentCost] = useState(2000);
  const [savingsRate, setSavingsRate] = useState(0.25);

  const d = useMemo(() => {
    const stock = zones.reduce((s, z) => s + z.stock_kg, 0);
    const inv = stock * unitCost;
    const pot = inv * (overview.overall_spoilage_risk_pct / 100) * lossFactor;
    const prev = pot * preventedFrac;
    const exp = Math.max(0, pot - prev);
    const fans = zones.filter((z) => z.fan_state === "ON").length;
    const vents = zones.filter((z) => z.vent_state === "OPEN").length;
    const energy = baseEnergy + fans * fanCost + vents * ventCost;
    const savings = energy * savingsRate;
    const roi = energy > 0 ? ((prev + savings) / energy) * 100 : 0;
    return { inv, pot, prev, exp, energy, savings, roi };
  }, [zones, unitCost, lossFactor, preventedFrac, baseEnergy, fanCost, ventCost, savingsRate, overview.overall_spoilage_risk_pct]);

  return (
    <div className="pb-10 font-sans text-gray-700">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Financials</h1>
        <p className="text-xs text-gray-500 mt-1 max-w-lg">
          Simulated ROI model using stock data and zone telemetry. Not real accounting — adjust the assumptions on the right.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-4">
            Key figures
          </div>

          <div className="divide-y divide-gray-200 text-xs font-mono">
            <Row label="Total Inventory Value" value={inr(d.inv)} accent="text-orange-600" note={`${zones.reduce((s,z)=>s+z.stock_kg,0).toLocaleString()} kg × ₹${unitCost}/kg`} />
            <Row label="Potential Loss" value={inr(d.pot)} accent="text-red-500" note="Risk-scaled spoilage estimate (simulated)" />
            <Row label="Expected Loss" value={inr(d.exp)} accent="text-amber-500" note="Remaining loss after prevention" />
            <Row label="Prevented Loss" value={inr(d.prev)} accent="text-emerald-600" note="Saved by interventions (simulated)" />
            <Row label="Energy Cost" value={inr(d.energy)} accent="text-gray-900" note={`${zones.filter(z=>z.fan_state==="ON").length} fans ON, ${zones.filter(z=>z.vent_state==="OPEN").length} vents OPEN`} />
            <Row label="Energy Savings" value={inr(d.savings)} accent="text-emerald-600" note={`${(savingsRate*100).toFixed(0)}% savings rate`} />
            <Row label="Estimated ROI" value={`${d.roi.toFixed(1)}%`} accent="text-orange-600" note="(Prevented + Savings) / Energy Cost" />
          </div>

          <div className="mt-4 text-[10px] font-mono text-gray-400">
            All figures are simulated demo values for hackathon presentation.
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-4">
            Assumptions
          </div>

          <div className="space-y-4 text-xs font-mono">
            <Field label="Unit cost (₹/kg)" value={unitCost} onChange={setUnitCost} step={1} />
            <Field label="Loss factor" value={lossFactor} onChange={setLossFactor} step={0.001} />
            <Field label="Prevented fraction" value={preventedFrac} onChange={setPreventedFrac} step={0.01} />

            <div className="pt-3 border-t border-gray-200">
              <div className="text-[9px] text-gray-400 uppercase tracking-widest mb-3">Energy model</div>
            </div>

            <Field label="Base energy cost" value={baseEnergy} onChange={setBaseEnergy} step={1} />
            <Field label="Fan cost / zone ON" value={fanCost} onChange={setFanCost} step={1} />
            <Field label="Vent cost / zone OPEN" value={ventCost} onChange={setVentCost} step={1} />
            <Field label="Savings rate" value={savingsRate} onChange={setSavingsRate} step={0.01} />
          </div>

          <div className="mt-4 text-[10px] font-mono text-gray-400 leading-relaxed">
            Demo only. Adjust values to match your real cost model.
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent, note }: { label: string; value: string; accent: string; note: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-gray-600 font-medium">{label}</div>
        <div className="text-[10px] text-gray-400 mt-0.5">{note}</div>
      </div>
      <div className={`text-base font-black ${accent}`}>{value}</div>
    </div>
  );
}

function Field({ label, value, onChange, step }: { label: string; value: number; onChange: (n: number) => void; step: number }) {
  return (
    <div>
      <label className="block text-[10px] text-gray-500 mb-1">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value || "0"))}
        className="w-full bg-white border border-gray-200 text-gray-900 rounded px-2.5 py-1.5 text-[11px] font-mono focus:outline-none focus:border-orange-500 transition-colors"
      />
    </div>
  );
}
