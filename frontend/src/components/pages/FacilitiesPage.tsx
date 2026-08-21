import { useMemo, useState } from "react";
import { ZoneData } from "../../data/simulation";
import { getAlertLevel, AlertLevel } from "../../data/alerting";
import {
  Badge,
  BadgeTone,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardSubtitle,
  PageIntro,
} from "../watermelon";

interface FacilitiesPageProps {
  zones: ZoneData[];
  onSelectZone: (zoneId: string) => void;
  onNavigatePage: (page: any) => void;
}

type Room = { id: string; name: string; zoneId: string };
type Warehouse = { id: string; name: string; rooms: Room[] };

const WAREHOUSES: Warehouse[] = [
  {
    id: "WH-1",
    name: "Warehouse 1",
    rooms: [
      { id: "W1-R1", name: "Room 1", zoneId: "ZONE-A" },
      { id: "W1-R2", name: "Room 2", zoneId: "ZONE-B" },
      { id: "W1-R3", name: "Room 3", zoneId: "ZONE-C" },
    ],
  },
  {
    id: "WH-2",
    name: "Warehouse 2",
    rooms: [
      { id: "W2-R1", name: "Room 1", zoneId: "ZONE-D" },
      { id: "W2-R2", name: "Room 2", zoneId: "ZONE-E" },
      { id: "W2-R3", name: "Room 3", zoneId: "ZONE-F" },
    ],
  },
];

const levelTone: Record<AlertLevel, BadgeTone> = {
  CRITICAL: "critical",
  AT_RISK: "warning",
  WARNING: "warning",
  NORMAL: "success",
};

function levelLabel(level: AlertLevel) {
  if (level === "AT_RISK") return "At risk";
  if (level === "CRITICAL") return "Critical";
  if (level === "WARNING") return "Warning";
  return "Good";
}

export default function FacilitiesPage({ zones, onSelectZone, onNavigatePage }: FacilitiesPageProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>("ZONE-A");

  const zoneMap = useMemo(() => {
    const m = new Map<string, ZoneData>();
    zones.forEach((z) => m.set(z.id, z));
    return m;
  }, [zones]);

  const rooms = useMemo(() => {
    return WAREHOUSES.flatMap((w) =>
      w.rooms.map((r) => {
        const z = zoneMap.get(r.zoneId);
        const risk = z?.risk_pct ?? 0;
        return { ...r, warehouse: w.name, zone: z, risk, level: getAlertLevel(risk) };
      })
    ).filter((r) => r.zone);
  }, [zoneMap]);

  const active = rooms.find((r) => r.zoneId === selectedZoneId) || rooms[0];
  const worst = rooms.reduce((w, r) => (r.risk > w.risk ? r : w), rooms[0]);
  const totalStock = zones.reduce((s, z) => s + z.stock_kg, 0);

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Storage locations"
        meta={<Badge tone="neutral">{totalStock.toLocaleString()} kg stored</Badge>}
        title="Organized by warehouse and room"
        lede="A management layer above the six-room layout — compare rooms, spot the weakest one, and jump straight into it on the storage map."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="!text-lg">Facility tree</CardTitle>
              </div>
            </CardHeader>
            <CardBody className="!pt-0 space-y-4">
              {WAREHOUSES.map((w) => (
                <div key={w.id}>
                  <div className="font-bold text-[15px] text-charcoal-900 mb-2.5">{w.name}</div>
                  <div className="pl-4 border-l-2 border-cream-300 space-y-1.5">
                    {w.rooms.map((r) => {
                      const room = rooms.find((x) => x.zoneId === r.zoneId);
                      if (!room) return null;
                      const isSelected = r.zoneId === selectedZoneId;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setSelectedZoneId(r.zoneId)}
                          aria-pressed={isSelected}
                          className={`w-full text-left px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
                            isSelected
                              ? "bg-forest-50 text-forest-800"
                              : "text-charcoal-500 hover:text-charcoal-900 hover:bg-cream-100"
                          }`}
                        >
                          {r.name}
                          <span className="ml-1.5 text-[12px] font-medium text-charcoal-400">
                            {room.risk.toFixed(0)}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>

          <div className="rounded-2xl bg-critical-50 border border-critical-100 p-5">
            <p className="text-[12px] font-bold uppercase tracking-wider text-critical-700/80 mb-1.5">
              Needs attention
            </p>
            <div className="font-display font-semibold text-xl text-charcoal-900">
              {worst.warehouse} · {worst.name}
            </div>
            <div className="mt-2.5">
              <Badge tone={levelTone[worst.level]} dot pulse={worst.level === "CRITICAL"}>
                {levelLabel(worst.level)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>
                  {active.warehouse} · {active.name}
                </CardTitle>
                <CardSubtitle>Live conditions for the selected room.</CardSubtitle>
              </div>
              <Badge tone={levelTone[active.level]}>{levelLabel(active.level)}</Badge>
            </CardHeader>
            <CardBody>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[14px]">
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <dt className="text-charcoal-500">Condition</dt>
                  <dd className="font-display font-semibold text-lg tabular-nums mt-0.5">{active.zone!.risk_pct}%</dd>
                </div>
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <dt className="text-charcoal-500">Temperature</dt>
                  <dd className="font-display font-semibold text-lg tabular-nums mt-0.5">{active.zone!.temperature_c}°C</dd>
                </div>
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <dt className="text-charcoal-500">Humidity</dt>
                  <dd className="font-display font-semibold text-lg tabular-nums mt-0.5">{active.zone!.humidity_pct}%</dd>
                </div>
                <div className="bg-cream-100 rounded-xl p-4 border border-cream-200">
                  <dt className="text-charcoal-500">Stock</dt>
                  <dd className="font-display font-semibold text-lg tabular-nums mt-0.5">
                    {active.zone!.stock_kg.toLocaleString()} kg
                  </dd>
                </div>
              </dl>
              <div className="mt-5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onSelectZone(active.zoneId);
                    onNavigatePage("digital_twin");
                  }}
                >
                  Open in storage map
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Compare rooms</CardTitle>
                <CardSubtitle>Condition index and stock for every room.</CardSubtitle>
              </div>
              <Badge tone="neutral">{rooms.length} rooms</Badge>
            </CardHeader>
            <CardBody>
              <div className="space-y-6">
                {WAREHOUSES.map((w) => (
                  <div key={w.id}>
                    <div className="text-[12px] font-bold uppercase tracking-wider text-charcoal-400 mb-3">{w.name}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {w.rooms.map((r) => {
                        const room = rooms.find((x) => x.zoneId === r.zoneId);
                        if (!room) return null;
                        const z = room.zone!;
                        const lvl = getAlertLevel(z.risk_pct);
                        return (
                          <button
                            key={r.id}
                            onClick={() => {
                              setSelectedZoneId(r.zoneId);
                              onSelectZone(r.zoneId);
                              onNavigatePage("digital_twin");
                            }}
                            className={`group text-left p-5 rounded-2xl border bg-white transition-all duration-150 hover:shadow-card ${
                              lvl === "CRITICAL"
                                ? "border-critical-200 hover:border-critical-500"
                                : lvl === "AT_RISK" || lvl === "WARNING"
                                ? "border-warning-100 hover:border-warning-500"
                                : "border-cream-300 hover:border-forest-400"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-display font-semibold text-lg text-charcoal-900 group-hover:text-forest-700 transition-colors">
                                {r.name}
                              </span>
                              <Badge tone={levelTone[lvl]}>{levelLabel(lvl)}</Badge>
                            </div>
                            <dl className="space-y-1.5 text-[14px]">
                              <div className="flex justify-between">
                                <dt className="text-charcoal-500">Condition</dt>
                                <dd className="font-semibold tabular-nums">{z.risk_pct}%</dd>
                              </div>
                              <div className="flex justify-between">
                                <dt className="text-charcoal-500">Stock</dt>
                                <dd className="font-semibold tabular-nums">{z.stock_kg.toLocaleString()} kg</dd>
                              </div>
                              <div className="flex justify-between">
                                <dt className="text-charcoal-500">Temp</dt>
                                <dd className="font-semibold tabular-nums">{z.temperature_c}°C</dd>
                              </div>
                            </dl>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
