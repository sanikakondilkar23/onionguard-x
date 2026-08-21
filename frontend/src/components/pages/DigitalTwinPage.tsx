import { useState } from "react";
import { PredictionResponse } from "../../api/client";
import { ZoneData } from "../../data/simulation";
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
  MetricBar,
  PageIntro,
  StatusDot,
  Tabs,
} from "../watermelon";
import { IconArrowRight, IconFan, IconWind } from "../icons";

interface DigitalTwinPageProps {
  zones: ZoneData[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
  onApplyIntervention: () => void;
  prediction?: PredictionResponse | null;
  canOperate?: boolean;
  loading?: boolean;
  onControlFan?: (state: "ON" | "OFF") => void;
  onControlVent?: (state: "OPEN" | "CLOSED") => void;
}

type DetailTab = "conditions" | "forecast" | "inspection";

interface ChamberSkin {
  fill: string;
  stroke: string;
  text: string;
}

function chamberSkin(riskPct: number): ChamberSkin {
  if (riskPct >= 70) return { fill: "#fbf0ed", stroke: "#bb4a2f", text: "#a03c25" };
  if (riskPct >= 40) return { fill: "#fbf3e4", stroke: "#c78a24", text: "#875816" };
  return { fill: "#f1f7ee", stroke: "#4a8552", text: "#305736" };
}

function heatColor(riskPct: number): string {
  const t = Math.max(0, Math.min(100, riskPct)) / 100;
  const lerp = (a: number, b: number, f: number) => Math.round(a + (b - a) * f);
  if (t <= 0.5) {
    const f = t / 0.5;
    return `rgb(${lerp(106, 218, f)}, ${lerp(160, 141, f)}, ${lerp(124, 34, f)})`;
  }
  const f = (t - 0.5) / 0.5;
  return `rgb(${lerp(218, 187, f)}, ${lerp(141, 74, f)}, ${lerp(34, 47, f)})`;
}

function OnionPile({ cx, cy }: { cx: number; cy: number }) {
  const onions = [
    [0, 0, 13],
    [-19, 5, 11],
    [19, 5, 11],
    [-9, -11, 10],
    [9, -11, 10],
  ] as const;
  return (
    <g opacity="0.9">
      {onions.map(([dx, dy, r], i) => (
        <circle key={i} cx={cx + dx} cy={cy + dy} r={r} fill={i % 2 ? "#eabf62" : "#dda23c"} stroke="#a15219" strokeWidth="1.2" />
      ))}
    </g>
  );
}

function WallFan({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="21" fill="#f3f7f4" stroke="#35684b" strokeWidth="2.5" />
      <g className="fan-spin">
        {[0, 120, 240].map((rot) => (
          <path
            key={rot}
            d="M0 -2.5 C -7 -2.5, -12 -7.5, -12 -14 C -12 -19, -8 -22, 0 -22 C 8 -22, 12 -19, 12 -14 C 12 -7.5, 7 -2.5, 0 -2.5 Z"
            fill="#48835f"
            transform={`rotate(${rot})`}
          />
        ))}
      </g>
      <circle r="3.5" fill="#1a3325" />
    </g>
  );
}

export default function DigitalTwinPage({
  zones,
  selectedZoneId,
  onSelectZone,
  onNavigatePage,
  onApplyIntervention,
  prediction,
  canOperate = false,
  loading = false,
  onControlFan,
  onControlVent,
}: DigitalTwinPageProps) {
  const activeZone = zones.find((z) => z.id === selectedZoneId) || zones[3];
  const isPhysicalNode = activeZone.id === "ZONE-D";
  const [tab, setTab] = useState<DetailTab>("conditions");
  const [view, setView] = useState<"blueprint" | "heatmap">("blueprint");

  const COLS = [80, 345, 610];
  const ROWS = [196, 384];
  const W = 230;
  const H = 148;

  const forecastForZone = prediction && prediction.zone_id === activeZone.id ? prediction : null;

  const factorTone = (level: string): "success" | "warning" | "critical" => {
    const l = level.toLowerCase();
    if (l.includes("high") || l.includes("critical")) return "critical";
    if (l.includes("med") || l.includes("warn")) return "warning";
    return "success";
  };

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Storage map"
        meta={<Badge tone="info">6 chambers · 1 field node</Badge>}
        title="Every chamber on one map"
        lede="A spatial view of the storage facility. Click any chamber to see its live conditions, forecast, and controls. Chamber D is instrumented with a physical sensor node; the remaining chambers are monitored through the environmental model."
        actions={
          <Button variant="primary" onClick={onApplyIntervention}>
            Apply recommended action
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>{view === "heatmap" ? "Risk heatmap" : "Facility blueprint"}</CardTitle>
              <CardSubtitle>
                {view === "heatmap"
                  ? "Top-down spoilage risk intensity. Click a chamber for details."
                  : "Click a chamber to inspect it. Colors reflect spoilage risk."}
              </CardSubtitle>
            </div>
            <Tabs
              value={view}
              onChange={(v) => setView(v as "blueprint" | "heatmap")}
              items={[
                { id: "blueprint", label: "Blueprint" },
                { id: "heatmap", label: "Heatmap" },
              ]}
            />
          </CardHeader>
          <CardBody>
            {view === "blueprint" && (
            <svg
              viewBox="0 0 920 600"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive facility map with six chambers, airflow duct, intake and exhaust fans"
            >
              <rect x="36" y="96" width="848" height="464" rx="14" fill="#faf5ea" stroke="#99c0a4" strokeWidth="3" />
              <path d="M 20 104 L 460 44 L 900 104" fill="none" stroke="#35684b" strokeWidth="5" strokeLinecap="round" />
              <rect x="36" y="548" width="848" height="10" rx="5" fill="#c4bcab" />

              <rect x="50" y="156" width="820" height="18" rx="9" fill="#d8e0bd" stroke="#82954d" strokeWidth="2" />

              {[
                { path: "M 62 165 L 858 165", dur: "8s", begin: "0s" },
                { path: "M 62 165 L 858 165", dur: "8s", begin: "-2.7s" },
                { path: "M 62 165 L 858 165", dur: "8s", begin: "-5.4s" },
                { path: "M 195 178 C 195 240, 130 300, 130 430", dur: "6s", begin: "-1s" },
                { path: "M 460 178 L 460 214", dur: "3s", begin: "-0.5s" },
                { path: "M 725 178 C 725 240, 790 300, 790 430", dur: "6s", begin: "-3.5s" },
                { path: "M 460 178 C 460 280, 460 320, 460 372", dur: "5s", begin: "-2s" },
              ].map((p, i) => (
                <circle key={i} r={i < 3 ? 5 : 4} fill={i < 3 ? "#82954d" : "#da8d22"} opacity="0.85">
                  <animateMotion dur={p.dur} begin={p.begin} repeatCount="indefinite" path={p.path} />
                </circle>
              ))}

              {zones.map((zone, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const x = COLS[col];
                const y = ROWS[row];
                const skin = chamberSkin(zone.risk_pct);
                const isSelected = zone.id === activeZone.id;
                return (
                  <g
                    key={zone.id}
                    onClick={() => onSelectZone(zone.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectZone(zone.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${zone.name}, ${zone.status}, ${zone.temperature_c} degrees, ${zone.humidity_pct} percent humidity, spoilage risk ${zone.risk_pct} percent`}
                    className={`cursor-pointer outline-none transition-all duration-200 ${
                      isSelected ? "" : "hover:opacity-80 focus-visible:opacity-80"
                    }`}
                  >
                    <title>{`${zone.name} — click to inspect`}</title>

                    {isSelected && (
                      <rect
                        x={x - 7}
                        y={y - 7}
                        width={W + 14}
                        height={H + 14}
                        rx="20"
                        fill="#2b543d"
                        opacity="0.08"
                        className="transition-all duration-200"
                      />
                    )}

                    <rect
                      x={x}
                      y={y}
                      width={W}
                      height={H}
                      rx="16"
                      fill={skin.fill}
                      stroke={isSelected ? "#2b543d" : skin.stroke}
                      strokeWidth={isSelected ? 4 : 2.5}
                      className="transition-all duration-200"
                    />

                    <text x={x + 20} y={y + 36} fontSize="16" fontWeight="700" fill="#2c2721" letterSpacing="1.5">
                      CHAMBER {zone.id.replace("ZONE-", "")}
                    </text>
                    <text x={x + 20} y={y + 58} fontSize="12" fontWeight="700" fill={skin.text} letterSpacing="2">
                      {zone.status.toUpperCase()}
                    </text>

                    <text x={x + 20} y={y + 94} fontSize="17" fontWeight="600" fill="#413a30">
                      {zone.temperature_c}°C <tspan fill="#c4bcab">|</tspan> {zone.humidity_pct}% RH
                    </text>
                    <text x={x + 20} y={y + 122} fontSize="13" fontWeight="600" fill={skin.text}>
                      Risk {zone.risk_pct}%
                    </text>

                    <OnionPile cx={x + W - 52} cy={y + H - 42} />

                    {zone.id === "ZONE-D" && (
                      <g>
                        <circle className="sensor-ring" cx={x + W - 28} cy={y + 26} r="7" fill="none" stroke="#da8d22" strokeWidth="2" />
                        <circle cx={x + W - 28} cy={y + 26} r="5.5" fill="#da8d22" stroke="#fffaf0" strokeWidth="2" />
                      </g>
                    )}
                  </g>
                );
              })}

              <WallFan x={54} y={310} />
              <WallFan x={866} y={310} />
              <text x="54" y="366" fontSize="13" fontWeight="700" fill="#35684b" textAnchor="middle">
                Intake
              </text>
              <text x="866" y="366" fontSize="13" fontWeight="700" fill="#35684b" textAnchor="middle">
                Exhaust
              </text>
            </svg>
            )}

            {view === "heatmap" && (
              <svg
                viewBox="0 0 920 600"
                className="w-full h-auto"
                role="img"
                aria-label="Top-down spoilage risk heatmap of six chambers"
              >
                <rect x="36" y="96" width="848" height="464" rx="14" fill="#faf5ea" stroke="#99c0a4" strokeWidth="3" />
                <path d="M 20 104 L 460 44 L 900 104" fill="none" stroke="#35684b" strokeWidth="5" strokeLinecap="round" />
                <rect x="36" y="548" width="848" height="10" rx="5" fill="#c4bcab" />

                {zones.map((zone, idx) => {
                  const col = idx % 3;
                  const row = Math.floor(idx / 3);
                  const x = COLS[col];
                  const y = ROWS[row];
                  const isSelected = zone.id === activeZone.id;
                  const light = zone.risk_pct >= 55;
                  return (
                    <g
                      key={zone.id}
                      onClick={() => onSelectZone(zone.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectZone(zone.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${zone.name}, ${zone.status}, spoilage risk ${zone.risk_pct} percent`}
                      className="cursor-pointer outline-none transition-all duration-300 hover:opacity-90 focus-visible:opacity-90"
                    >
                      <title>{`${zone.name} — click for details`}</title>

                      {isSelected && (
                        <rect x={x - 7} y={y - 7} width={W + 14} height={H + 14} rx="20" fill="#2b543d" opacity="0.12" />
                      )}
                      <rect
                        x={x}
                        y={y}
                        width={W}
                        height={H}
                        rx="16"
                        fill={heatColor(zone.risk_pct)}
                        stroke={isSelected ? "#2b543d" : "transparent"}
                        strokeWidth={isSelected ? 4 : 0}
                        opacity={isSelected ? 1 : 0.88}
                        className="transition-all duration-500"
                      />

                      <text x={x + 22} y={y + 46} fontSize="32" fontWeight="700" fill={light ? "#fdfbf5" : "#2c2721"}>
                        {zone.id.replace("ZONE-", "")}
                      </text>
                      <text
                        x={x + 22}
                        y={y + 70}
                        fontSize="12"
                        fontWeight="700"
                        letterSpacing="1.5"
                        fill={light ? "rgba(253,251,245,0.85)" : "#5b5244"}
                      >
                        {zone.status.toUpperCase()}
                      </text>
                      <text x={x + 22} y={y + H - 40} fontSize="16" fontWeight="600" fill={light ? "#fdfbf5" : "#413a30"}>
                        {zone.temperature_c}°C | {zone.humidity_pct}% RH
                      </text>
                      <text x={x + 22} y={y + H - 18} fontSize="13" fontWeight="700" fill={light ? "#fdfbf5" : "#2c2721"}>
                        Risk {zone.risk_pct}%
                      </text>

                      {zone.id === "ZONE-D" && (
                        <g>
                          <circle className="sensor-ring" cx={x + W - 28} cy={y + 26} r="7" fill="none" stroke="#fffaf0" strokeWidth="2" />
                          <circle cx={x + W - 28} cy={y + 26} r="5.5" fill="#fffaf0" opacity="0.95" />
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            {view === "heatmap" ? (
              <div className="mt-5 pt-4 border-t border-cream-300">
                <div
                  aria-hidden
                  className="h-3 rounded-full w-full"
                  style={{ background: "linear-gradient(to right, #6aa07c, #da8d22, #bb4a2f)" }}
                />
                <div className="flex justify-between mt-1.5 text-[12px] font-bold text-charcoal-500">
                  <span>Safe</span>
                  <span>Moderate</span>
                  <span>High</span>
                  <span>Critical</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-cream-300 text-[13px] font-medium text-charcoal-500">
                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-2">
                    <StatusDot tone="success" /> Healthy (&lt;40%)
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusDot tone="warning" /> Warning (40–70%)
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusDot tone="critical" pulse /> Critical (&gt;70%)
                  </span>
                </div>
                <span className="flex items-center gap-1.5">
                  <IconWind width={14} height={14} />
                  Main duct flows intake → exhaust
                </span>
              </div>
            )}
          </CardBody>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <div key={activeZone.id} className="animate-scale-in">
              <CardHeader className="!pb-4">
                <div>
                  <CardTitle>
                    Chamber {activeZone.id.replace("ZONE-", "")}
                    <span className="block text-[14px] font-sans font-medium text-charcoal-500 mt-1">{activeZone.name}</span>
                  </CardTitle>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Badge tone={statusTone(activeZone.status)} dot pulse={activeZone.risk_pct >= 70}>
                    {activeZone.status}
                  </Badge>
                  <Badge tone={isPhysicalNode ? "gold" : "neutral"}>{isPhysicalNode ? "Live node" : "Modeled"}</Badge>
                </div>
              </CardHeader>

              <CardBody className="pt-0">
                <Tabs
                  className="w-full mb-5 [&>button]:flex-1"
                  value={tab}
                  onChange={(t) => setTab(t)}
                  items={[
                    { id: "conditions", label: "Conditions" },
                    { id: "forecast", label: "Forecast" },
                    { id: "inspection", label: "Inspection" },
                  ]}
                />

                {tab === "conditions" && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Temperature", value: `${activeZone.temperature_c}°C`, warn: activeZone.temperature_c >= 28 },
                        { label: "Humidity", value: `${activeZone.humidity_pct}%`, warn: activeZone.humidity_pct >= 75 },
                        { label: "Airflow", value: activeZone.airflow, warn: activeZone.airflow === "LOW" },
                        { label: "Moisture", value: activeZone.moisture, warn: activeZone.moisture !== "Normal" },
                      ].map((m) => (
                        <div key={m.label} className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                          <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-500 block">{m.label}</span>
                          <span className={`text-[19px] font-bold tabular-nums block mt-1 ${m.warn ? "text-warning-600" : "text-charcoal-900"}`}>
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <MetricBar
                      label="Spoilage risk"
                      value={activeZone.risk_pct}
                      suffix="%"
                      tone={progressTone(activeZone.risk_pct)}
                      valueClassName={riskValueClass(activeZone.risk_pct)}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white rounded-xl p-4 border border-cream-200 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-charcoal-500">Stock</span>
                        <span className="font-display font-semibold text-lg text-charcoal-900 tabular-nums">
                          {activeZone.stock_kg.toLocaleString()} kg
                        </span>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-cream-200 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-charcoal-500">Shelf life</span>
                        <span className="font-display font-semibold text-lg text-gold-600 tabular-nums">
                          {activeZone.shelf_life_days} d
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl p-4 border bg-forest-50 border-forest-100 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[13px] font-semibold text-forest-800">
                          <IconFan width={16} height={16} /> Fan
                        </span>
                        <Badge tone={activeZone.fan_state === "ON" ? "success" : "neutral"}>{activeZone.fan_state}</Badge>
                      </div>
                      <div className="rounded-xl p-4 border bg-leaf-50 border-leaf-100 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[13px] font-semibold text-leaf-700">
                          <IconWind width={16} height={16} /> Vent
                        </span>
                        <Badge tone={activeZone.vent_state === "OPEN" ? "success" : "neutral"}>{activeZone.vent_state}</Badge>
                      </div>
                    </div>

                    <p className="text-[12px] leading-relaxed text-charcoal-400">
                      Data source: {isPhysicalNode ? "live ESP32 demonstration node" : "environmental model (simulated values)"}.
                    </p>
                  </div>
                )}

                {tab === "forecast" && (
                  <div className="space-y-5">
                    {forecastForZone ? (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { label: "Now", value: forecastForZone.current_risk_pct },
                            { label: "+6 h", value: forecastForZone.predictions.plus_6h },
                            { label: "+12 h", value: forecastForZone.predictions.plus_12h },
                            { label: "+24 h", value: forecastForZone.predictions.plus_24h },
                          ].map((f, i) => (
                            <div key={f.label} className="bg-cream-100 rounded-xl p-3.5 border border-cream-200 text-center">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-charcoal-500">{f.label}</div>
                              <div className={`font-display font-semibold text-2xl tabular-nums mt-1 ${riskValueClass(f.value)}`}>
                                {f.value}%
                              </div>
                              {i > 0 && (
                                <div className={`text-[11px] font-bold mt-0.5 ${f.value > forecastForZone.current_risk_pct ? "text-critical-500" : "text-success-600"}`}>
                                  {f.value > forecastForZone.current_risk_pct ? "↑" : f.value < forecastForZone.current_risk_pct ? "↓" : "→"}{" "}
                                  {Math.abs(f.value - forecastForZone.current_risk_pct)} pts
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        <div>
                          <h4 className="text-[14px] font-bold text-charcoal-800 mb-3">Explainable risk factors</h4>
                          <div className="space-y-3.5">
                            {forecastForZone.explainable_risk_factors.map((f) => (
                              <MetricBar
                                key={f.factor}
                                label={f.factor}
                                value={f.contribution_pct}
                                suffix="%"
                                tone={factorTone(f.level)}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <Alert tone="info" title="Forecast unavailable">
                        The spoilage forecast service could not be reached. Live conditions above remain available from
                        the last telemetry sync.
                      </Alert>
                    )}
                  </div>
                )}

                {tab === "inspection" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[15px] font-bold text-charcoal-800">Visual inspection</h4>
                      <Badge tone="success" dot>
                        Online
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-success-50 rounded-xl p-3 text-center border border-success-100">
                        <span className="text-[12px] font-semibold uppercase tracking-wide text-success-700 block">Normal</span>
                        <span className="font-display font-semibold text-2xl text-success-600 tabular-nums">
                          {activeZone.camera_status.normal_pct}%
                        </span>
                      </div>
                      <div className="bg-critical-50 rounded-xl p-3 text-center border border-critical-100">
                        <span className="text-[12px] font-semibold uppercase tracking-wide text-critical-700 block">Abnormal</span>
                        <span className="font-display font-semibold text-2xl text-critical-600 tabular-nums">
                          {activeZone.camera_status.abnormal_pct}%
                        </span>
                      </div>
                    </div>
                    <p className="text-[13px] font-semibold uppercase tracking-wider text-charcoal-500 mb-1.5">
                      Detected indicators
                    </p>
                    <ul className="space-y-1.5">
                      {activeZone.camera_status.indicators.map((ind, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[14px] text-charcoal-700">
                          <span aria-hidden className="mt-[7px] w-1.5 h-1.5 rounded-full bg-gold-500 shrink-0" />
                          {ind}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardBody>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Chamber controls</CardTitle>
                <CardSubtitle>Fan and ventilation commands for the selected chamber.</CardSubtitle>
              </div>
              {!canOperate && <Badge tone="warning">View only</Badge>}
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant={activeZone.fan_state === "ON" ? "primary" : "secondary"}
                  onClick={() => onControlFan?.(activeZone.fan_state === "ON" ? "OFF" : "ON")}
                  disabled={!canOperate || !onControlFan || loading}
                  loading={loading}
                >
                  Fan {activeZone.fan_state === "ON" ? "OFF" : "ON"}
                </Button>
                <Button
                  variant={activeZone.vent_state === "OPEN" ? "primary" : "secondary"}
                  onClick={() => onControlVent?.(activeZone.vent_state === "OPEN" ? "CLOSED" : "OPEN")}
                  disabled={!canOperate || !onControlVent || loading}
                >
                  Vent {activeZone.vent_state === "OPEN" ? "Close" : "Open"}
                </Button>
              </div>
              {!canOperate ? (
                <p className="text-[13px] text-charcoal-500">
                  Controls require an Operator or Admin role. Sign in with an elevated role to command actuators.
                </p>
              ) : (
                <p className="text-[13px] text-charcoal-500">
                  Commands are sent immediately over the facility actuator bridge. One physical node instruments
                  Chamber D; other chambers respond through the environmental model.
                </p>
              )}
            </CardBody>
          </Card>

          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => onNavigatePage("prediction")}>
              Spoilage risk forecast <IconArrowRight width={15} height={15} />
            </Button>
            <Button variant="accent" fullWidth onClick={onApplyIntervention} disabled={!canOperate}>
              Apply action
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
