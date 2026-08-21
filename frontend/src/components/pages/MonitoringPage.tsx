import { useMemo, useState } from "react";
import { ZoneData } from "../../data/simulation";
import { riskValueClass } from "../../data/risk";
import { RANGES, RangeId, genSeries, genFanActivity, gasBase, gasLabel } from "../../data/history";
import { Sparkline, TrendChart } from "../charts/TrendChart";
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  PageIntro,
  StatusDot,
  Tabs,
} from "../watermelon";
import { IconDrop, IconFan, IconThermo, IconWind } from "../icons";

interface MonitoringPageProps {
  zones: ZoneData[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
}

function isPhysicalNodeLabel(zone: ZoneData) {
  return zone.id === "ZONE-D" ? "Live ESP32 node reading" : "Modeled reading";
}

export default function MonitoringPage({
  zones,
  selectedZoneId,
  onSelectZone,
  onNavigatePage,
}: MonitoringPageProps) {
  const [range, setRange] = useState<RangeId>("24H");
  const activeZone = zones.find((z) => z.id === selectedZoneId) || zones[3];
  const cfg = RANGES[range];
  const gradTemp = `grad-temp-${activeZone.id}`;
  const gradHum = `grad-hum-${activeZone.id}`;
  const gradGas = `grad-gas-${activeZone.id}`;

  const gasNow = gasBase(activeZone);

  const tempSeries = useMemo(
    () => genSeries(`${activeZone.id}-temp-${range}`, cfg.points, cfg.spread, activeZone.temperature_c, 17, 38),
    [activeZone.id, activeZone.temperature_c, range, cfg.points, cfg.spread]
  );
  const humSeries = useMemo(
    () => genSeries(`${activeZone.id}-hum-${range}`, cfg.points, cfg.spread * 2.2, activeZone.humidity_pct, 35, 95),
    [activeZone.id, activeZone.humidity_pct, range, cfg.points, cfg.spread]
  );
  const gasSeries = useMemo(
    () => genSeries(`${activeZone.id}-gas-${range}`, cfg.points, cfg.spread * 3, gasNow, 5, 95),
    [activeZone.id, gasNow, range, cfg.points, cfg.spread]
  );
  const fanActivity = useMemo(
    () => genFanActivity(`${activeZone.id}-fan-${range}`, cfg.points, activeZone.risk_pct, activeZone.fan_state === "ON"),
    [activeZone.id, activeZone.risk_pct, activeZone.fan_state, range, cfg.points]
  );

  const delta = (s: number[]) => s[s.length - 1] - s[0];

  const sensorCards = [
    {
      label: "Temperature",
      value: `${activeZone.temperature_c}°C`,
      icon: IconThermo,
      chip: "bg-critical-50 text-critical-600",
      spark: tempSeries,
      color: "#bb4a2f",
      deltaVal: `${delta(tempSeries) >= 0 ? "+" : ""}${delta(tempSeries).toFixed(1)}°C`,
      deltaUp: delta(tempSeries) >= 0,
      note: isPhysicalNodeLabel(activeZone),
    },
    {
      label: "Humidity",
      value: `${activeZone.humidity_pct}%`,
      icon: IconDrop,
      chip: "bg-forest-50 text-forest-600",
      spark: humSeries,
      color: "#48835f",
      deltaVal: `${delta(humSeries) >= 0 ? "+" : ""}${Math.round(delta(humSeries))}%`,
      deltaUp: delta(humSeries) >= 0,
      note: isPhysicalNodeLabel(activeZone),
    },
    {
      label: "Gas Level",
      value: gasLabel(gasNow),
      icon: IconWind,
      chip: "bg-leaf-100 text-leaf-700",
      spark: gasSeries,
      color: "#82954d",
      deltaVal: `${gasNow} idx`,
      deltaUp: true,
      note: "Sample estimate · no gas sensor installed",
    },
    {
      label: "Fan Status",
      value: activeZone.fan_state,
      icon: IconFan,
      chip: activeZone.fan_state === "ON" ? "bg-success-50 text-success-600" : "bg-cream-200 text-charcoal-500",
      spark: null,
      color: "#4a8552",
      deltaVal: activeZone.vent_state === "OPEN" ? "Vent open" : "Vent closed",
      deltaUp: activeZone.fan_state === "ON",
      note: "Single-speed relay · no speed telemetry",
    },
  ];

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Live monitoring"
        meta={<StatusDot tone="success" pulse />}
        title="Sensor readings, chamber by chamber"
        lede="Environmental telemetry from the facility bridge. Chamber D reports from a physical node; other chambers are modeled. Historical traces are simulated for demonstration — live readings are point-in-time."
        actions={
          <Tabs
            value={range}
            onChange={(r) => setRange(r as RangeId)}
            items={[
              { id: "1H", label: "1H" },
              { id: "6H", label: "6H" },
              { id: "24H", label: "24H" },
              { id: "7D", label: "7D" },
              { id: "30D", label: "30D" },
            ]}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-charcoal-500 mr-1">Chamber</span>
        <Tabs
          value={activeZone.id}
          onChange={(id) => onSelectZone(id)}
          items={zones.map((z) => ({ id: z.id, label: z.id.replace("ZONE-", "Ch. ") }))}
        />
        <Badge
          tone={activeZone.risk_pct >= 70 ? "critical" : activeZone.risk_pct >= 40 ? "warning" : "success"}
          dot
          pulse={activeZone.risk_pct >= 70}
        >
          {activeZone.status}
        </Badge>
      </div>

      <section aria-label="Current sensor readings" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {sensorCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-3xl border border-cream-300/80 shadow-card p-6 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-charcoal-500">{c.label}</span>
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.chip}`}>
                  <Icon width={19} height={19} />
                </span>
              </div>
              <div className="flex items-end justify-between gap-3">
                <span
                  className={`font-display font-semibold tabular-nums leading-none text-[2.1rem] ${
                    c.label === "Fan Status" ? (c.value === "ON" ? "text-success-600" : "text-charcoal-400") : "text-charcoal-900"
                  }`}
                >
                  {c.value}
                </span>
                {c.spark && <Sparkline data={c.spark} color={c.color} />}
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-cream-200">
                <span className={`text-[13px] font-bold tabular-nums ${c.deltaUp ? "text-warning-600" : "text-success-600"}`}>
                  {c.deltaVal}
                </span>
                <span className="text-[11px] font-semibold text-charcoal-400 text-right max-w-[55%] leading-tight">
                  {c.note}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Temperature trend</CardTitle>
              <CardSubtitle>{activeZone.name}</CardSubtitle>
            </div>
            <Badge tone="critical">°C</Badge>
          </CardHeader>
          <CardBody>
            <TrendChart
              key={`${activeZone.id}-temp-${range}`}
              data={tempSeries}
              color="#bb4a2f"
              gradId={gradTemp}
              suffix="°"
              xLabels={cfg.labels}
              yMin={18}
              yMax={34}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Humidity trend</CardTitle>
              <CardSubtitle>Safe band below 70% RH</CardSubtitle>
            </div>
            <Badge tone="info">% RH</Badge>
          </CardHeader>
          <CardBody>
            <TrendChart
              key={`${activeZone.id}-hum-${range}`}
              data={humSeries}
              color="#48835f"
              gradId={gradHum}
              suffix="%"
              xLabels={cfg.labels}
              bandLow={45}
              bandHigh={70}
              yMin={35}
              yMax={90}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Gas level index</CardTitle>
              <CardSubtitle>Modeled from humidity, moisture &amp; airflow</CardSubtitle>
            </div>
            <Badge tone="gold">Sample data</Badge>
          </CardHeader>
          <CardBody>
            <TrendChart
              key={`${activeZone.id}-gas-${range}`}
              data={gasSeries}
              color="#82954d"
              gradId={gradGas}
              xLabels={cfg.labels}
              bandLow={5}
              bandHigh={35}
              yMin={0}
              yMax={100}
            />
            <p className="text-[12px] text-charcoal-400 mt-2">
              No gas sensor is installed in this facility. The index is a demonstration estimate derived from live
              humidity and airflow readings.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Fan activity</CardTitle>
              <CardSubtitle>When the exhaust fan was running</CardSubtitle>
            </div>
            <Badge tone={activeZone.fan_state === "ON" ? "success" : "neutral"} dot pulse={activeZone.fan_state === "ON"}>
              {activeZone.fan_state === "ON" ? "Running now" : "Idle now"}
            </Badge>
          </CardHeader>
          <CardBody>
            <div className="flex items-end gap-[3px] h-24" role="img" aria-label="Fan activity timeline">
              {fanActivity.map((on, i) => (
                <div
                  key={i}
                  title={`${on ? "Fan ON" : "Fan OFF"} · point ${i + 1} of ${fanActivity.length}`}
                  className={`flex-1 rounded-sm transition-colors duration-150 ${
                    on ? "bg-forest-500 hover:bg-forest-600" : "bg-cream-200 hover:bg-cream-300"
                  } ${i === fanActivity.length - 1 ? "ring-2 ring-gold-400 ring-offset-1" : ""}`}
                  style={{ height: on ? "100%" : "38%" }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2 text-[11px] font-semibold text-charcoal-400">
              <span>{cfg.labels[0]}</span>
              <span>{cfg.labels[2]}</span>
            </div>
            <p className="text-[12px] text-charcoal-400 mt-3">
              Simulated duty pattern for demonstration. The physical relay fan is single-speed — only ON/OFF state is
              reported.
            </p>
          </CardBody>
        </Card>
      </div>

      <Alert tone="info" title="About these traces">
        History beyond the current reading is generated as clearly-marked sample data so the dashboard can be explored
        without a backend. Current values come from the same telemetry used across the facility pages.{" "}
        <button
          onClick={() => onNavigatePage("digital_twin")}
          className={`font-bold underline underline-offset-2 decoration-gold-400 ${riskValueClass(activeZone.risk_pct)}`}
        >
          Open the storage map →
        </button>
      </Alert>
    </div>
  );
}
