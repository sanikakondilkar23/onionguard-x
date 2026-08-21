import { PredictionResponse } from "../../api/client";
import { ZoneData } from "../../data/simulation";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  MetricBar,
  PageIntro,
  Progress,
} from "../watermelon";
import { IconDrop, IconThermo, IconWind } from "../icons";

interface PredictionPageProps {
  prediction: PredictionResponse | null;
  zone: ZoneData;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
}

interface RiskTier {
  label: string;
  valueCls: string;
  segCls: string;
}

function riskTier(v: number): RiskTier {
  if (v >= 85) return { label: "CRITICAL RISK", valueCls: "text-critical-600", segCls: "bg-critical-500" };
  if (v >= 70) return { label: "HIGH RISK", valueCls: "text-gold-600", segCls: "bg-gold-600" };
  if (v >= 40) return { label: "MODERATE RISK", valueCls: "text-warning-600", segCls: "bg-warning-500" };
  return { label: "LOW RISK", valueCls: "text-success-600", segCls: "bg-success-500" };
}

const TIERS = [
  { label: "Low", cls: "bg-success-500" },
  { label: "Moderate", cls: "bg-warning-500" },
  { label: "High", cls: "bg-gold-600" },
  { label: "Critical", cls: "bg-critical-500" },
];

const TIER_BOUNDS = [0, 40, 70, 85, 100];

export default function PredictionPage({
  prediction,
  zone,
  onNavigatePage,
  onApplyIntervention,
}: PredictionPageProps) {
  const currentRisk = prediction?.current_risk_pct ?? zone.risk_pct;
  const p6 = prediction?.predictions.plus_6h ?? Math.min(99, currentRisk + 4);
  const p12 = prediction?.predictions.plus_12h ?? Math.min(99, currentRisk + 7);
  const p24 = prediction?.predictions.plus_24h ?? Math.min(99, currentRisk + 9);

  const tier = riskTier(currentRisk);

  const factors = prediction?.explainable_risk_factors || [
    { factor: "Humidity", contribution_pct: 32, level: "High contribution" },
    { factor: "Airflow (derived)", contribution_pct: 27, level: "High contribution" },
    { factor: "Temperature", contribution_pct: 18, level: "Medium contribution" },
    { factor: "Risk trend", contribution_pct: 13, level: "Medium contribution" },
    { factor: "Visual condition", contribution_pct: 10, level: "Contributing" },
  ];

  const gasProxy = Math.min(
    95,
    Math.max(5, Math.round(zone.humidity_pct * 0.55 + (zone.airflow === "LOW" ? 18 : 0) + (zone.moisture !== "Normal" ? 12 : 0)))
  );

  const conditions = [
    zone.humidity_pct >= 68
      ? { icon: IconDrop, text: "High humidity", detail: `${zone.humidity_pct}% RH` }
      : null,
    zone.temperature_c >= 25.5
      ? { icon: IconThermo, text: "Rising temperature", detail: `${zone.temperature_c}°C` }
      : null,
    gasProxy >= 35
      ? { icon: IconWind, text: "Elevated gas level", detail: `${gasProxy} idx · sample` }
      : null,
  ].filter((c): c is { icon: typeof IconDrop; text: string; detail: string } => c !== null);

  const trajectory = [
    { label: "Now", val: currentRisk },
    { label: "+6 hours", val: p6 },
    { label: "+12 hours", val: p12 },
    { label: "+24 hours", val: p24 },
  ];

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Predictive monitoring"
        meta={<Badge tone="info">{zone.id} · {zone.id === "ZONE-D" ? "live node" : "modeled"}</Badge>}
        title="Spoilage Risk Index"
        lede="A transparent spoilage risk forecast for the next 24 hours, with the environmental conditions driving deterioration."
        actions={
          <Button variant="primary" onClick={onApplyIntervention}>
            Apply recommended action
          </Button>
        }
      />

      <Card>
        <CardBody className="py-7">
          <div key={`${zone.id}-${currentRisk}`} className="animate-scale-in grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-8 xl:gap-12 items-center">
            <div className="flex items-center gap-6">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className={`font-display font-semibold text-[5rem] leading-none tabular-nums ${tier.valueCls}`}>
                    {Math.round(currentRisk)}
                  </span>
                  <span className="font-display font-semibold text-3xl text-charcoal-300">/ 100</span>
                </div>
                <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-[13px] font-bold tracking-wide bg-cream-100 border border-cream-300`}>
                  <span aria-hidden className={`w-2 h-2 rounded-full ${tier.segCls}`} />
                  <span className={tier.valueCls}>{tier.label}</span>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between mb-1.5">
                  {TIERS.map((t, i) => {
                    const active = currentRisk >= TIER_BOUNDS[i] && currentRisk < TIER_BOUNDS[i + 1];
                    return (
                      <span
                        key={t.label}
                        className={`text-[11px] font-bold uppercase tracking-wider ${active ? "text-charcoal-800" : "text-charcoal-400"}`}
                      >
                        <span aria-hidden className={`inline-block w-2 h-2 rounded-full mr-1.5 ${t.cls}`} />
                        {t.label}
                      </span>
                    );
                  })}
                </div>
                <div className="relative flex gap-1 h-3.5">
                  {TIERS.map((t, i) => (
                    <div
                      key={t.label}
                      className={`${t.cls} rounded-sm transition-all duration-500 ${i === 0 ? "rounded-l-full" : ""} ${i === TIERS.length - 1 ? "rounded-r-full" : ""}`}
                      style={{ width: `${TIER_BOUNDS[i + 1] - TIER_BOUNDS[i]}%`, opacity: currentRisk >= TIER_BOUNDS[i] ? 1 : 0.25 }}
                    />
                  ))}
                  <span
                    aria-hidden
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-4 border-white shadow-lift transition-all duration-700 ${tier.segCls}`}
                    style={{ left: `${currentRisk}%` }}
                  />
                </div>
                <div className="relative h-4 mt-1">
                  <span
                    className="absolute -translate-x-1/2 text-[11px] font-bold text-charcoal-500 tabular-nums transition-all duration-700"
                    style={{ left: `${currentRisk}%` }}
                  >
                    {Math.round(currentRisk)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-[0.1em] text-charcoal-500 mb-2.5">
                  Contributing conditions
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {conditions.length > 0 ? (
                    conditions.map((c) => {
                      const Icon = c.icon;
                      return (
                        <span
                          key={c.text}
                          className="inline-flex items-center gap-2 bg-cream-100 border border-cream-300 rounded-full pl-2.5 pr-3.5 py-1.5"
                        >
                          <Icon width={15} height={15} className="text-warning-600" />
                          <span className="text-[13px] font-bold text-charcoal-800">{c.text}</span>
                          <span className="text-[12px] font-semibold text-charcoal-400 tabular-nums">{c.detail}</span>
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-[13px] font-semibold text-success-600">
                      All conditions within safe range
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Spoilage risk trajectory</CardTitle>
                <CardSubtitle>Forecast horizon: next 24 hours · critical threshold at 65%</CardSubtitle>
              </div>
              <Badge tone="warning">Shelf life {zone.shelf_life_days} days</Badge>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
                {[
                  { label: "Current risk", val: currentRisk, sub: "Now" },
                  { label: "In 6 hours", val: p6, sub: `${p6 - currentRisk >= 0 ? "+" : ""}${p6 - currentRisk} pts` },
                  { label: "In 12 hours", val: p12, sub: `${p12 - currentRisk >= 0 ? "+" : ""}${p12 - currentRisk} pts` },
                  { label: "In 24 hours", val: p24, sub: `${p24 - currentRisk >= 0 ? "+" : ""}${p24 - currentRisk} pts` },
                ].map((c) => (
                  <div key={c.label} className="bg-cream-100 rounded-xl border border-cream-200 p-4">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">
                      {c.label}
                    </span>
                    <span className={`font-display font-semibold text-metric tabular-nums block mt-1.5 ${riskTier(c.val).valueCls}`}>
                      {Math.round(c.val)}%
                    </span>
                    <span className="text-[12px] font-semibold text-charcoal-400 block mt-1">{c.sub}</span>
                  </div>
                ))}
              </div>

              <h4 className="text-[13px] font-bold uppercase tracking-[0.08em] text-charcoal-500 mb-4">
                Deterioration curve
              </h4>
              <div className="space-y-5">
                {trajectory.map((t) => (
                  <MetricBar
                    key={t.label}
                    label={t.label}
                    value={t.val}
                    tone={t.val >= 70 ? "critical" : t.val >= 40 ? "warning" : "success"}
                  />
                ))}
              </div>

              <div className="mt-3 flex items-center gap-3 text-[13px] text-charcoal-500">
                <div className="flex-1">
                  <Progress value={65} tone="critical" size="sm" />
                </div>
                <span className="font-semibold whitespace-nowrap">65% critical line</span>
              </div>
            </CardBody>
          </Card>

          <div className="rounded-2xl bg-gold-50 border border-gold-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-[16px] text-gold-800">See how intervention reverses this curve</h4>
              <p className="text-[14px] text-charcoal-600 mt-1">
                Simulate fan + ventilation to preview the recovery path down to 18% risk.
              </p>
            </div>
            <Button variant="accent" onClick={() => onNavigatePage("what_if")}>
              Open scenario simulator →
            </Button>
          </div>
        </div>

        <Card className="self-start">
          <CardHeader>
            <div>
              <CardTitle>Why is risk rising?</CardTitle>
              <CardSubtitle>Contribution of each environmental factor</CardSubtitle>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {factors.map((item, idx) => (
                <div key={idx} className="bg-cream-100 rounded-xl border border-cream-200 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-[15px] text-charcoal-800">{item.factor}</span>
                    <span className="font-bold text-[15px] text-forest-700 tabular-nums">{item.contribution_pct}%</span>
                  </div>
                  <Progress value={item.contribution_pct * 2.5} tone="info" size="sm" />
                  <div className="text-[12px] font-semibold uppercase tracking-wide text-warning-600 mt-2">
                    {item.level}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl bg-cream-100 border border-cream-300 p-4 text-[13px] leading-relaxed text-charcoal-600">
              <span className="font-bold text-charcoal-800 block mb-0.5">Model transparency</span>
              Physics-informed predictive monitoring model. Forecasts update as new sensor readings arrive.
            </div>

            <Button variant="primary" fullWidth size="lg" className="mt-5" onClick={onApplyIntervention}>
              Apply recommended action
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
