import { useMemo, useState } from "react";
import { SystemOverview, ZoneData } from "../../data/simulation";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  Field,
  Input,
  PageIntro,
} from "../watermelon";

interface FinancialIntelligencePageProps {
  overview: SystemOverview;
  zones: ZoneData[];
}

function inr(n: number) {
  try { return `₹${n.toLocaleString("en-IN")}`; } catch { return `₹${Math.round(n)}`; }
}

function fmtTons(kg: number) {
  return `${(kg / 1000).toFixed(1)} t`;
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
    const spoilageKg = stock * (overview.overall_spoilage_risk_pct / 100) * lossFactor;
    return { stock, inv, pot, prev, exp, energy, savings, roi, spoilageKg };
  }, [zones, unitCost, lossFactor, preventedFrac, baseEnergy, fanCost, ventCost, savingsRate, overview.overall_spoilage_risk_pct]);

  const totalSavings = d.prev + d.savings;

  const metrics = [
    {
      label: "Total Onion Quantity",
      value: fmtTons(d.stock),
      sub: `${d.stock.toLocaleString()} kg across ${zones.length} chambers`,
      cls: "text-forest-800",
    },
    {
      label: "Market Price",
      value: `₹${unitCost}`,
      sub: "per kg · adjust in assumptions",
      cls: "text-charcoal-900",
    },
    {
      label: "Estimated Spoilage",
      value: fmtTons(d.spoilageKg),
      sub: `${overview.overall_spoilage_risk_pct}% facility risk × loss factor`,
      cls: "text-critical-600",
    },
    {
      label: "Estimated Loss",
      value: inr(d.exp),
      sub: "remaining loss after prevention",
      cls: "text-warning-600",
    },
    {
      label: "Estimated Savings",
      value: inr(totalSavings),
      sub: `prevented loss + ${inr(d.savings)} energy`,
      cls: "text-success-600",
    },
  ];

  const bars = [
    { label: "Potential loss", value: d.pot, color: "bg-critical-500" },
    { label: "Prevented", value: d.prev, color: "bg-success-500" },
    { label: "Expected loss", value: d.exp, color: "bg-warning-500" },
    { label: "Energy savings", value: d.savings, color: "bg-gold-500" },
  ];
  const maxBar = Math.max(...bars.map((b) => b.value), 1);

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="ROI & savings"
        meta={<Badge tone="gold">Planning estimates</Badge>}
        title="What is storage really costing you?"
        lede="Live stock levels and zone telemetry turned into plain business numbers. Adjust the assumptions to match your operation — everything updates instantly."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <section aria-label="Key financial figures" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="bg-white rounded-3xl border border-cream-300/80 shadow-card p-6 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-charcoal-500 block mb-3">
                  {m.label}
                </span>
                <span className={`font-display font-semibold tabular-nums leading-none text-[2.2rem] ${m.cls}`}>
                  {m.value}
                </span>
                <p className="text-[12px] font-medium text-charcoal-400 mt-3 leading-snug">{m.sub}</p>
              </div>
            ))}

            <div className="rounded-3xl bg-gradient-to-br from-gold-500 to-gold-600 shadow-pop p-6 text-white sm:col-span-2 xl:col-span-1">
              <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-gold-100 block mb-3">
                Return on investment
              </span>
              <span className="font-display font-semibold tabular-nums leading-none text-[2.8rem]">
                {d.roi.toFixed(0)}
                <span className="text-2xl font-sans font-bold ml-0.5">%</span>
              </span>
              <p className="text-[12px] font-medium text-gold-100 mt-3 leading-snug">
                Every ₹1 spent on ventilation returns ₹{(d.roi / 100).toFixed(2)} in saved onions and energy
              </p>
            </div>
          </section>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Where the money goes</CardTitle>
                <CardSubtitle>Potential loss versus what active storage control recovers.</CardSubtitle>
              </div>
              <Badge tone="neutral" uppercase={false}>This season</Badge>
            </CardHeader>
            <CardBody className="space-y-5">
              {bars.map((b) => (
                <div key={b.label}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-[14px] font-semibold text-charcoal-700">{b.label}</span>
                    <span className="font-display font-semibold text-lg tabular-nums text-charcoal-900">{inr(b.value)}</span>
                  </div>
                  <div className="h-4 rounded-full bg-cream-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.color} transition-all duration-700 ease-out`}
                      style={{ width: `${Math.max(2, (b.value / maxBar) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              <p className="text-[13px] text-charcoal-400 pt-1">
                Potential loss is what spoilage could cost without intervention. Prevented is the share avoided by fans,
                ventilation and night flushing.
              </p>
            </CardBody>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <div>
              <CardTitle>Assumptions</CardTitle>
              <CardSubtitle>Tune the model to your operation.</CardSubtitle>
            </div>
          </CardHeader>
          <CardBody className="space-y-5">
            <Field label="Unit cost (₹ / kg)">
              <Input type="number" step={1} value={unitCost} onChange={(e) => setUnitCost(parseFloat(e.target.value || "0"))} />
            </Field>
            <Field label="Loss factor" hint="Share of at-risk stock assumed lost without action.">
              <Input type="number" step={0.001} value={lossFactor} onChange={(e) => setLossFactor(parseFloat(e.target.value || "0"))} />
            </Field>
            <Field label="Prevented fraction" hint="Share of potential loss avoided by intervention.">
              <Input type="number" step={0.01} value={preventedFrac} onChange={(e) => setPreventedFrac(parseFloat(e.target.value || "0"))} />
            </Field>

            <div className="pt-4 border-t border-cream-200">
              <h4 className="text-[12px] font-bold uppercase tracking-[0.08em] text-charcoal-500 mb-4">Energy model</h4>
              <div className="space-y-5">
                <Field label="Base energy cost (₹)">
                  <Input type="number" step={1} value={baseEnergy} onChange={(e) => setBaseEnergy(parseFloat(e.target.value || "0"))} />
                </Field>
                <Field label="Fan cost per chamber ON (₹)">
                  <Input type="number" step={1} value={fanCost} onChange={(e) => setFanCost(parseFloat(e.target.value || "0"))} />
                </Field>
                <Field label="Vent cost per chamber OPEN (₹)">
                  <Input type="number" step={1} value={ventCost} onChange={(e) => setVentCost(parseFloat(e.target.value || "0"))} />
                </Field>
                <Field label="Savings rate">
                  <Input type="number" step={0.01} value={savingsRate} onChange={(e) => setSavingsRate(parseFloat(e.target.value || "0"))} />
                </Field>
              </div>
            </div>

            <p className="text-[13px] text-charcoal-400 pt-2 border-t border-cream-200">
              Illustrative planning estimates — not accounting figures.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
