import { ZoneData } from "../../data/simulation";
import { progressTone, riskValueClass, statusTone } from "../../data/risk";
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
  StatusDot,
} from "../watermelon";
import { IconFan, IconWind } from "../icons";

interface DigitalTwinPageProps {
  zones: ZoneData[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
  canOperate?: boolean;
  loading?: boolean;
  onControlFan?: (state: "ON" | "OFF") => void;
  onControlVent?: (state: "OPEN" | "CLOSED") => void;
}

interface RoomSkin {
  fill: string;
  stroke: string;
  text: string;
}

function roomSkin(riskPct: number): RoomSkin {
  if (riskPct >= 70) return { fill: "#fbf0ed", stroke: "#bb4a2f", text: "#a03c25" };
  if (riskPct >= 40) return { fill: "#fbf3e4", stroke: "#c78a24", text: "#875816" };
  return { fill: "#f1f7ee", stroke: "#4a8552", text: "#305736" };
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

function roomLetter(zoneId: string) {
  return zoneId.replace("ZONE-", "");
}

export default function DigitalTwinPage({
  zones,
  selectedZoneId,
  onSelectZone,
  canOperate = false,
  loading = false,
  onControlFan,
  onControlVent,
}: DigitalTwinPageProps) {
  const activeZone = zones.find((z) => z.id === selectedZoneId) || zones[3];

  const COLS = [80, 345, 610];
  const ROWS = [196, 384];
  const W = 230;
  const H = 148;

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Storage map"
        meta={<Badge tone="info">6 rooms · 2 warehouses</Badge>}
        title="Every room on one map"
        lede="A spatial view of the storage facility. Click any room to see its live conditions and controls."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Facility blueprint</CardTitle>
              <CardSubtitle>Click a room to inspect it. Colors reflect its current condition index.</CardSubtitle>
            </div>
          </CardHeader>
          <CardBody>
            <svg
              viewBox="0 0 920 600"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive facility map with six rooms, airflow duct, intake and exhaust fans"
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
                const skin = roomSkin(zone.risk_pct);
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
                    aria-label={`${zone.name}, ${zone.status}, ${zone.temperature_c} degrees, ${zone.humidity_pct} percent humidity`}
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
                      ROOM {roomLetter(zone.id)}
                    </text>
                    <text x={x + 20} y={y + 58} fontSize="12" fontWeight="700" fill={skin.text} letterSpacing="2">
                      {zone.status.toUpperCase()}
                    </text>

                    <text x={x + 20} y={y + 94} fontSize="17" fontWeight="600" fill="#413a30">
                      {zone.temperature_c}°C <tspan fill="#c4bcab">|</tspan> {zone.humidity_pct}% RH
                    </text>
                    <text x={x + 20} y={y + 122} fontSize="13" fontWeight="600" fill={skin.text}>
                      Condition index {zone.risk_pct}%
                    </text>

                    <OnionPile cx={x + W - 52} cy={y + H - 42} />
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
          </CardBody>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <div key={activeZone.id} className="animate-scale-in">
              <CardHeader className="!pb-4">
                <div>
                  <CardTitle>
                    Room {roomLetter(activeZone.id)}
                    <span className="block text-[14px] font-sans font-medium text-charcoal-500 mt-1">{activeZone.name}</span>
                  </CardTitle>
                </div>
                <Badge tone={statusTone(activeZone.status)} dot pulse={activeZone.risk_pct >= 70}>
                  {activeZone.status}
                </Badge>
              </CardHeader>

              <CardBody className="pt-0 space-y-5">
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
                  label="Condition index"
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
              </CardBody>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Room controls</CardTitle>
                <CardSubtitle>Fan and ventilation for the selected room.</CardSubtitle>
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
              {!canOperate && (
                <p className="text-[13px] text-charcoal-500">
                  Controls require an Operator or Admin role.
                </p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
