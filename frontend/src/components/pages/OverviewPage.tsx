import { useMemo } from "react";
import { SystemOverview, ZoneData } from "../../data/simulation";
import { progressTone, riskValueClass, statusTone } from "../../data/risk";
import { RANGES, genSeries } from "../../data/history";
import { Sparkline } from "../charts/TrendChart";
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
import {
  IconArrowRight,
  IconBox,
  IconShield,
  IconWarehouse,
  IconWarning,
} from "../icons";
import NightFlushCard from "./NightFlushCard";
import type { NavPage } from "../Sidebar";

interface OverviewPageProps {
  overview: SystemOverview;
  zones: ZoneData[];
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: NavPage) => void;
}

function roomLetter(zoneId: string) {
  return zoneId.replace("ZONE-", "");
}

export default function OverviewPage({
  overview,
  zones,
  onSelectZone,
  onNavigatePage,
}: OverviewPageProps) {
  const totalStockKg = zones.reduce((s, z) => s + z.stock_kg, 0) || overview.total_stock_kg;
  const totalTons = totalStockKg / 1000;

  const riskLabel =
    overview.overall_spoilage_risk_pct >= 70
      ? "High"
      : overview.overall_spoilage_risk_pct >= 40
      ? "Moderate"
      : "Low";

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

  // ── Performance summary data ────────────────────────────────────────────
  const perf = useMemo(() => {
    const cfg = RANGES["24H"];
    const avgTemp = zones.reduce((s, z) => s + z.temperature_c, 0) / Math.max(zones.length, 1);
    const avgHum = zones.reduce((s, z) => s + z.humidity_pct, 0) / Math.max(zones.length, 1);
    const tempSeries = genSeries("overview-temp-24H", cfg.points, cfg.spread, avgTemp, 17, 38);
    const humSeries = genSeries("overview-hum-24H", cfg.points, cfg.spread * 2.2, avgHum, 35, 95);
    const fansOn = zones.filter((z) => z.fan_state === "ON").length;
    return { tempSeries, humSeries, avgTemp, avgHum, fansOn };
  }, [zones]);

  const metrics = [
    {
      label: "Storage Rooms",
      value: `${zones.length}`,
      unit: "",
      icon: IconWarehouse,
      chip: "bg-forest-50 text-forest-600",
      hint: "Rooms A–F under monitoring",
      valueCls: undefined as string | undefined,
      onClick: () => onNavigatePage("facilities"),
    },
    {
      label: "Onion Stock",
      value: totalTons.toFixed(1),
      unit: "Tons",
      icon: IconBox,
      chip: "bg-gold-50 text-gold-600",
      hint: `${totalStockKg.toLocaleString()} kg across all rooms`,
      valueCls: undefined as string | undefined,
      onClick: () => onNavigatePage("stock"),
    },
    {
      label: "Storage Health",
      value: `${Math.round(overview.facility_health_pct)}%`,
      unit: "",
      icon: IconShield,
      chip: "bg-success-50 text-success-600",
      hint: `${overview.estimated_shelf_life_days}-day avg. shelf life`,
      valueCls: undefined as string | undefined,
      onClick: () => onNavigatePage("monitoring"),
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
      onClick: () => onNavigatePage("monitoring"),
    },
  ];

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Facility overview"
        title="Your facility, understood at a glance"
        lede="Live temperature, humidity, and airflow for every room — so you hear about risks before spoilage starts."
        actions={
          <Button variant="primary" onClick={() => onNavigatePage("digital_twin")}>
            Open storage map <IconArrowRight width={15} height={15} />
          </Button>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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

      {/* ── Performance summary (compact analytics) ─────────────────────── */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Performance summary</CardTitle>
            <CardSubtitle>Last 24 hours across all rooms.</CardSubtitle>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigatePage("monitoring")}>
            Live monitoring <IconArrowRight width={15} height={15} />
          </Button>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
            <div>
              <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Temperature trend</span>
              <span className="font-display font-semibold text-metric tabular-nums block mt-1">
                {perf.avgTemp.toFixed(1)}°C
              </span>
              <div className="mt-2">
                <Sparkline data={perf.tempSeries} color="#bb4a2f" />
              </div>
            </div>
            <div>
              <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Humidity trend</span>
              <span className="font-display font-semibold text-metric tabular-nums block mt-1">
                {Math.round(perf.avgHum)}%
              </span>
              <div className="mt-2">
                <Sparkline data={perf.humSeries} color="#48835f" />
              </div>
            </div>
            <div>
              <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Fan usage</span>
              <span className="font-display font-semibold text-metric tabular-nums block mt-1">
                {perf.fansOn}
                <span className="text-lg font-sans font-bold text-charcoal-400 ml-1.5">of {zones.length} running</span>
              </span>
              <div className="mt-3 pr-4">
                <Progress value={(perf.fansOn / Math.max(zones.length, 1)) * 100} tone="info" size="sm" />
              </div>
            </div>
            <div>
              <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500">Storage performance</span>
              <span className="font-display font-semibold text-metric text-success-600 tabular-nums block mt-1">
                {Math.round(overview.facility_health_pct)}%
              </span>
              <div className="mt-3 pr-4">
                <MetricBar
                  label="Facility health"
                  value={overview.facility_health_pct}
                  suffix="%"
                  tone="success"
                />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <NightFlushCard />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Stock condition</CardTitle>
              <CardSubtitle>Distribution of onion stock by health state</CardSubtitle>
            </div>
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
              <CardTitle>Condition by room</CardTitle>
              <CardSubtitle>Click a room to inspect it on the storage map.</CardSubtitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigatePage("digital_twin")}>
              Storage map <IconArrowRight width={15} height={15} />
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
                  <span className="font-display font-semibold text-[15px] text-charcoal-800 w-[86px] shrink-0">
                    Room {roomLetter(zone.id)}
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
                <div className="relative ml-[98px] sm:ml-[98px]">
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
            <CardTitle>Rooms</CardTitle>
            <CardSubtitle>Select a room to inspect its layout and live telemetry.</CardSubtitle>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigatePage("facilities")}>
            Warehouses &amp; rooms →
          </Button>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {zones.map((zone) => {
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
                    <span className="font-display font-semibold text-lg text-charcoal-900">
                      Room {roomLetter(zone.id)}
                    </span>
                    <Badge tone={statusTone(zone.status)} dot pulse={zone.risk_pct >= 70}>
                      {zone.status}
                    </Badge>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-semibold uppercase tracking-wide text-charcoal-500">
                      Condition index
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Rooms healthy", value: zones.filter((z) => z.risk_pct < 40).length },
          { label: "Rooms at risk", value: zones.filter((z) => z.risk_pct >= 40 && z.risk_pct < 70).length },
          { label: "Rooms critical", value: zones.filter((z) => z.risk_pct >= 70).length },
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
  );
}
