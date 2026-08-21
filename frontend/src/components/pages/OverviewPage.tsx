import { SystemOverview, ZoneData } from "../../data/simulation";
import { progressTone, riskValueClass, statusTone } from "../../data/risk";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  PageIntro,
  Progress,
  StatusDot,
} from "../watermelon";
import {
  IconArrowRight,
  IconBox,
  IconCoins,
  IconShield,
  IconTrend,
  IconWarehouse,
  IconWarning,
} from "../icons";
import NightFlushCard from "./NightFlushCard";

interface OverviewPageProps {
  overview: SystemOverview;
  zones: ZoneData[];
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
}

function inr(n: number) {
  try {
    return `₹${Math.round(n).toLocaleString("en-IN")}`;
  } catch {
    return `₹${Math.round(n)}`;
  }
}

export default function OverviewPage({
  overview,
  zones,
  onSelectZone,
  onNavigatePage,
  onApplyIntervention,
}: OverviewPageProps) {
  const zoneD = zones.find((z) => z.id === "ZONE-D") || zones[3];
  const totalStockKg = zones.reduce((s, z) => s + z.stock_kg, 0) || overview.total_stock_kg;
  const totalTons = totalStockKg / 1000;

  const riskLabel =
    overview.overall_spoilage_risk_pct >= 70
      ? "High"
      : overview.overall_spoilage_risk_pct >= 40
      ? "Moderate"
      : "Low";

  const savingsEstimate = (() => {
    const unitCost = 85;
    const lossFactor = 0.294;
    const preventedFrac = 0.625;
    const potentialLoss = totalStockKg * unitCost * (overview.overall_spoilage_risk_pct / 100) * lossFactor;
    return potentialLoss * preventedFrac;
  })();

  const trajectoryMeta: Record<string, { cls: string; arrow: string }> = {
    INCREASING: { cls: "text-warning-600", arrow: "↑" },
    DECREASING: { cls: "text-success-600", arrow: "↓" },
    STABLE: { cls: "text-charcoal-500", arrow: "→" },
  };
  const traj = trajectoryMeta[overview.risk_trajectory] ?? trajectoryMeta.STABLE;

  const healthSegments = [
    { label: "Healthy", kg: overview.healthy_kg, color: "#4a8552" },
    { label: "At risk", kg: overview.at_risk_kg, color: "#c78a24" },
    { label: "Critical", kg: overview.critical_kg, color: "#bb4a2f" },
  ];
  const donutR = 70;
  const donutC = 2 * Math.PI * donutR;
  let donutOffset = 0;
  const donutSegs = healthSegments.map((s) => {
    const frac = totalStockKg > 0 ? s.kg / totalStockKg : 0;
    const seg = { ...s, dash: frac * donutC, gap: donutC - frac * donutC, offset: -donutOffset };
    donutOffset += frac * donutC;
    return seg;
  });

  const metrics = [
    {
      label: "Total Storage",
      value: `${zones.length}`,
      unit: "Chambers",
      icon: IconWarehouse,
      chip: "bg-forest-50 text-forest-600",
      hint: "Zones A–F under monitoring",
      onClick: () => onNavigatePage("facilities"),
    },
    {
      label: "Onion Stock",
      value: totalTons.toFixed(1),
      unit: "Tons",
      icon: IconBox,
      chip: "bg-gold-50 text-gold-600",
      hint: `${totalStockKg.toLocaleString()} kg across all chambers`,
      onClick: () => onNavigatePage("stock"),
    },
    {
      label: "Storage Health",
      value: `${Math.round(overview.facility_health_pct)}%`,
      unit: "",
      icon: IconShield,
      chip: "bg-success-50 text-success-600",
      hint: `${overview.estimated_shelf_life_days}-day avg. shelf life`,
      onClick: () => onNavigatePage("analytics"),
    },
    {
      label: "Current Risk",
      value: riskLabel,
      unit: "",
      icon: IconWarning,
      chip:
        riskLabel === "High"
          ? "bg-critical-50 text-critical-600"
          : riskLabel === "Moderate"
          ? "bg-warning-50 text-warning-600"
          : "bg-success-50 text-success-600",
      hint: (
        <span className="inline-flex items-center gap-1.5">
          <span className={`font-bold ${traj.cls}`}>{traj.arrow}</span>
          {overview.risk_trajectory.charAt(0) + overview.risk_trajectory.slice(1).toLowerCase()} ·{" "}
          {overview.overall_spoilage_risk_pct}% index
        </span>
      ),
      valueCls:
        riskLabel === "High"
          ? "text-critical-600"
          : riskLabel === "Moderate"
          ? "text-warning-600"
          : "text-success-600",
      onClick: () => onNavigatePage("prediction"),
    },
    {
      label: "Estimated Savings",
      value: inr(savingsEstimate),
      unit: "",
      icon: IconCoins,
      chip: "bg-leaf-100 text-leaf-700",
      hint: "Prevented spoilage loss · planning model",
      onClick: () => onNavigatePage("financials"),
    },
  ];

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Facility command center"
        meta={<StatusDot tone="success" pulse />}
        title="Your facility, understood at a glance"
        lede="Live environmental conditions, spoilage risk, and recommended actions across all six storage chambers — with a physical sensor node reporting from Chamber D."
        actions={
          <>
            <Button variant="secondary" onClick={() => onNavigatePage("what_if")}>
              Open scenario simulator
            </Button>
            <Button variant="primary" onClick={onApplyIntervention}>
              Apply recommended action
            </Button>
          </>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.label}
              onClick={m.onClick}
              className="group text-left bg-white rounded-3xl border border-cream-300/80 shadow-card p-7 flex flex-col hover:shadow-lift hover:-translate-y-1 hover:border-forest-300 transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-charcoal-500 leading-snug">
                  {m.label}
                </span>
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${m.chip}`}>
                  <Icon width={21} height={21} />
                </span>
              </div>
              <span
                className={`font-display font-semibold tabular-nums leading-none mt-5 text-[2.6rem] ${
                  m.valueCls ?? "text-charcoal-900"
                }`}
              >
                {m.value}
                {m.unit && (
                  <span className="text-lg font-sans font-bold text-charcoal-400 ml-2">{m.unit}</span>
                )}
              </span>
              <span className="text-[13px] font-medium text-charcoal-500 mt-3">{m.hint}</span>
            </button>
          );
        })}
      </section>

      <NightFlushCard />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Stock condition</CardTitle>
              <CardSubtitle>Distribution of onion stock by health state</CardSubtitle>
            </div>
            <Badge tone="info">Live mix</Badge>
          </CardHeader>
          <CardBody>
            <div className="flex flex-col sm:flex-row items-center gap-7">
              <svg viewBox="0 0 200 200" className="w-44 h-44 shrink-0" role="img" aria-label="Stock condition distribution donut chart">
                <circle cx="100" cy="100" r={donutR} fill="none" stroke="#f3ebd8" strokeWidth="26" />
                {donutSegs.map((s) =>
                  s.dash > 0 ? (
                    <circle
                      key={s.label}
                      cx="100"
                      cy="100"
                      r={donutR}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="26"
                      strokeDasharray={`${s.dash} ${s.gap}`}
                      strokeDashoffset={s.offset}
                      transform="rotate(-90 100 100)"
                      className="transition-all duration-700"
                    >
                      <title>{`${s.label}: ${s.kg.toLocaleString()} kg`}</title>
                    </circle>
                  ) : null
                )}
                <text x="100" y="94" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1d1a15" fontFamily="Fraunces, Georgia, serif">
                  {totalTons.toFixed(1)}
                </text>
                <text x="100" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#8d8069" letterSpacing="1">
                  TONS STORED
                </text>
              </svg>

              <ul className="space-y-3.5 w-full sm:w-auto sm:min-w-[150px]">
                {healthSegments.map((s) => (
                  <li key={s.label} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-[14px] font-semibold text-charcoal-700">
                      <span aria-hidden className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      {s.label}
                    </span>
                    <span className="text-[14px] font-bold tabular-nums text-charcoal-900">
                      {(s.kg / 1000).toFixed(1)} t
                    </span>
                  </li>
                ))}
                <li className="pt-3 border-t border-cream-200 text-[13px] text-charcoal-500">
                  {Math.round((overview.healthy_kg / Math.max(totalStockKg, 1)) * 100)}% of stock in healthy condition
                </li>
              </ul>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <div>
              <CardTitle>Spoilage risk by chamber</CardTitle>
              <CardSubtitle>Click a chamber to inspect it on the live map.</CardSubtitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigatePage("digital_twin")}>
              Live map <IconArrowRight width={15} height={15} />
            </Button>
          </CardHeader>
          <CardBody className="space-y-4">
            {zones.map((zone) => (
              <button
                key={zone.id}
                onClick={() => {
                  onSelectZone(zone.id);
                  onNavigatePage("digital_twin");
                }}
                className="group w-full text-left rounded-xl px-3 py-2.5 -mx-1 hover:bg-cream-100 transition-colors duration-150"
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="font-display font-semibold text-[15px] text-charcoal-800 w-[74px] shrink-0">
                    Ch. {zone.id.replace("ZONE-", "")}
                  </span>
                  <Badge tone={statusTone(zone.status)} dot pulse={zone.risk_pct >= 70}>
                    {zone.status}
                  </Badge>
                  <span className="ml-auto flex items-center gap-3">
                    <span className="hidden sm:flex items-center gap-1.5 text-[13px] font-medium text-charcoal-500 tabular-nums">
                      {zone.temperature_c}°C · {zone.humidity_pct}% RH
                    </span>
                    <span className={`font-display font-semibold text-lg tabular-nums ${riskValueClass(zone.risk_pct)}`}>
                      {zone.risk_pct}%
                    </span>
                  </span>
                </div>
                <div className="relative ml-[86px] sm:ml-[86px]">
                  <Progress value={zone.risk_pct} tone={progressTone(zone.risk_pct)} size="sm" />
                  <span aria-hidden className="absolute top-[-3px] bottom-[-3px] w-px bg-charcoal-300/70" style={{ left: "40%" }} />
                  <span aria-hidden className="absolute top-[-3px] bottom-[-3px] w-px bg-charcoal-300/70" style={{ left: "70%" }} />
                </div>
              </button>
            ))}
            <p className="text-[12px] font-medium text-charcoal-400 pt-1 pl-3">
              Tick marks mark the 40% warning and 70% critical thresholds.
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Storage chambers</CardTitle>
            <CardSubtitle>Select a chamber to inspect its live layout and telemetry.</CardSubtitle>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigatePage("facilities")}>
            Facilities &amp; chambers →
          </Button>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {zones.map((zone) => {
              const isPhysical = zone.id === "ZONE-D";
              return (
                <button
                  key={zone.id}
                  onClick={() => {
                    onSelectZone(zone.id);
                    onNavigatePage("digital_twin");
                  }}
                  className="text-left p-5 rounded-2xl border border-cream-300 bg-cream-50 hover:bg-white hover:border-forest-300 hover:shadow-card hover:-translate-y-0.5 transition-all duration-150 group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-lg text-charcoal-900">{zone.id}</span>
                      {isPhysical && <Badge tone="gold">Field node</Badge>}
                    </div>
                    <Badge tone={statusTone(zone.status)} dot pulse={zone.risk_pct >= 70}>
                      {zone.status}
                    </Badge>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-semibold uppercase tracking-wide text-charcoal-500">
                      Spoilage risk
                    </span>
                    <span className={`font-display font-semibold text-metric tabular-nums ${riskValueClass(zone.risk_pct)}`}>
                      {zone.risk_pct}%
                    </span>
                  </div>

                  <div className="mt-3">
                    <Progress value={zone.risk_pct} tone={progressTone(zone.risk_pct)} size="sm" />
                  </div>

                  <dl className="grid grid-cols-2 gap-x-5 gap-y-2 mt-4 pt-4 border-t border-cream-200 text-[14px]">
                    <div className="flex justify-between">
                      <dt className="text-charcoal-500">Temp</dt>
                      <dd className="font-semibold tabular-nums">{zone.temperature_c}°C</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-charcoal-500">Humidity</dt>
                      <dd className="font-semibold tabular-nums">{zone.humidity_pct}%</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-charcoal-500">Airflow</dt>
                      <dd className={`font-semibold ${zone.airflow === "LOW" ? "text-warning-600" : "text-success-600"}`}>
                        {zone.airflow}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-charcoal-500">Stock</dt>
                      <dd className="font-semibold tabular-nums">{zone.stock_kg.toLocaleString()} kg</dd>
                    </div>
                  </dl>
                </button>
              );
            })}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-forest-950 bg-grain border-forest-900">
          <CardHeader>
            <div>
              <CardTitle className="!text-cream-50">Chamber D · Live conditions</CardTitle>
              <CardSubtitle className="!text-cream-100/50">Physical sensor node reporting</CardSubtitle>
            </div>
            <Badge tone="gold" dot pulse>
              Live
            </Badge>
          </CardHeader>
          <CardBody>
            <div className="space-y-2.5">
              {[
                { label: "Temperature", value: `${zoneD.temperature_c}°C`, sub: "DHT22 sensor", warn: false },
                {
                  label: "Humidity",
                  value: `${zoneD.humidity_pct}%`,
                  sub: zoneD.humidity_pct >= 80 ? "Above safe threshold" : "Within range",
                  warn: zoneD.humidity_pct >= 80,
                },
                {
                  label: "Airflow",
                  value: zoneD.airflow,
                  sub: "Derived from fan / vent state",
                  warn: zoneD.airflow === "LOW",
                },
                {
                  label: "Moisture",
                  value: zoneD.moisture,
                  sub: "Probe estimate",
                  warn: zoneD.moisture === "High",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-3 px-4 rounded-xl bg-forest-900/70 border border-forest-800"
                >
                  <div>
                    <div className="text-[15px] font-medium text-cream-100">{row.label}</div>
                    <div className="text-[12px] text-cream-100/40 mt-0.5">{row.sub}</div>
                  </div>
                  <span
                    className={`font-display font-semibold text-xl tabular-nums ${
                      row.warn ? "text-warning-400" : "text-cream-50"
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Predictive monitoring &amp; decision</CardTitle>
                <CardSubtitle>Where spoilage risk is heading, and what to do about it.</CardSubtitle>
              </div>
              <Badge tone="info">Forecast</Badge>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <div className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Spoilage risk</div>
                  <div className="font-display font-semibold text-metric text-critical-600 tabular-nums mt-1.5">
                    {overview.overall_spoilage_risk_pct}%
                  </div>
                </div>
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <div className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Trajectory</div>
                  <div className={`font-display font-semibold text-2xl mt-1.5 ${traj.cls}`}>
                    {traj.arrow} {overview.risk_trajectory.charAt(0) + overview.risk_trajectory.slice(1).toLowerCase()}
                  </div>
                </div>
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <div className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Shelf life</div>
                  <div className="font-display font-semibold text-metric text-gold-600 tabular-nums mt-1.5">
                    {overview.estimated_shelf_life_days}
                    <span className="text-lg font-sans font-bold text-charcoal-400 ml-1">days</span>
                  </div>
                </div>
              </div>

              <Alert tone="critical" title={`Priority alert — ${overview.priority_alert.toLowerCase()}`} className="mb-4">
                High humidity ({zoneD.humidity_pct}%) and stagnant airflow in Chamber D. Sprouting risk within 24 hours
                without intervention.
              </Alert>

              <Alert
                tone="warning"
                title="Smart recommendation"
                actions={
                  <>
                    <Button variant="secondary" size="sm" onClick={() => onNavigatePage("what_if")}>
                      Simulate first
                    </Button>
                    <Button variant="accent" size="sm" onClick={onApplyIntervention}>
                      Apply now
                    </Button>
                  </>
                }
              >
                <span className="font-semibold text-charcoal-800">{overview.ai_recommendation.action}</span> — expected
                reduction <span className="font-bold text-success-600">{overview.ai_recommendation.expected_risk_reduction}</span>.
              </Alert>
            </CardBody>
          </Card>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Chambers healthy", value: zones.filter((z) => z.risk_pct < 40).length },
              { label: "Chambers at risk", value: zones.filter((z) => z.risk_pct >= 40 && z.risk_pct < 70).length },
              { label: "Chambers critical", value: zones.filter((z) => z.risk_pct >= 70).length },
              { label: "Fans running", value: zones.filter((z) => z.fan_state === "ON").length },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-white rounded-2xl border border-cream-300/80 shadow-card p-4 hover:shadow-card hover:-translate-y-0.5 transition-all duration-150"
              >
                <div className="font-display font-semibold text-3xl text-forest-700 tabular-nums">{s.value}</div>
                <div className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Card className="border-dashed">
        <CardBody className="py-4">
          <div className="flex items-start gap-3">
            <IconTrend width={18} height={18} className="text-charcoal-400 mt-0.5 shrink-0" />
            <p className="text-[13px] leading-relaxed text-charcoal-500">
              Savings figure uses the facility planning model (₹85/kg valuation, 29.4% baseline loss factor, 62.5%
              prevention rate) applied to live stock and risk data. Adjust the assumptions on the{" "}
              <button
                onClick={() => onNavigatePage("financials")}
                className="font-bold text-forest-700 underline underline-offset-2 decoration-gold-400 hover:text-forest-800"
              >
                ROI &amp; Savings
              </button>{" "}
              page.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
