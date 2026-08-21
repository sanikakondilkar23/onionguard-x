import { useMemo, useState } from "react";
import { ZoneData } from "../../data/simulation";
import { getAlertLevel, AlertLevel } from "../../data/alerting";
import {
  Badge,
  BadgeTone,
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

type Chamber = { id: string; name: string; zoneIds: string[] };
type Warehouse = { id: string; name: string; chambers: Chamber[] };

const FACILITIES: Warehouse[] = [
  {
    id: "WH-01",
    name: "Warehouse 01",
    chambers: [
      { id: "CH-A", name: "Chamber A", zoneIds: ["ZONE-A", "ZONE-B", "ZONE-C"] },
      { id: "CH-B", name: "Chamber B", zoneIds: ["ZONE-D", "ZONE-E", "ZONE-F"] },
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
  const [selectedChamber, setSelectedChamber] = useState<string>("CH-A");

  const zoneMap = useMemo(() => {
    const m = new Map<string, ZoneData>();
    zones.forEach((z) => m.set(z.id, z));
    return m;
  }, [zones]);

  const chamberStats = useMemo(() => {
    return FACILITIES[0].chambers.map((ch) => {
      const chZones = ch.zoneIds.map((id) => zoneMap.get(id)).filter(Boolean) as ZoneData[];
      const avgRisk = chZones.length ? chZones.reduce((s, z) => s + z.risk_pct, 0) / chZones.length : 0;
      const totalStock = chZones.reduce((s, z) => s + z.stock_kg, 0);
      return { ...ch, avgRisk, totalStock, level: getAlertLevel(avgRisk), zones: chZones };
    });
  }, [zoneMap]);

  const active = chamberStats.find((c) => c.id === selectedChamber) || chamberStats[0];
  const worst = chamberStats.reduce((w, c) => (c.avgRisk > w.avgRisk ? c : w), chamberStats[0]);
  const totalStock = zones.reduce((s, z) => s + z.stock_kg, 0);

  return (
    <div className="space-y-9 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Facilities & chambers"
        meta={<Badge tone="neutral">{totalStock.toLocaleString()} kg stored</Badge>}
        title="Organized by warehouse and chamber"
        lede="A management layer above the six-zone layout — compare chambers, spot the weakest one, and jump straight into its zones."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="!text-lg">Facility tree</CardTitle>
              </div>
            </CardHeader>
            <CardBody className="!pt-0">
              <div className="font-bold text-[15px] text-charcoal-900 mb-2.5">{FACILITIES[0].name}</div>
              <div className="pl-4 border-l-2 border-cream-300 space-y-1.5">
                {chamberStats.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChamber(ch.id)}
                    aria-pressed={ch.id === selectedChamber}
                    className={`w-full text-left px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
                      ch.id === selectedChamber
                        ? "bg-forest-50 text-forest-800"
                        : "text-charcoal-500 hover:text-charcoal-900 hover:bg-cream-100"
                    }`}
                  >
                    {ch.name}
                    <span className="ml-1.5 text-[12px] font-medium text-charcoal-400">
                      avg {ch.avgRisk.toFixed(0)}%
                    </span>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>

          <div className="rounded-2xl bg-critical-50 border border-critical-100 p-5">
            <p className="text-[12px] font-bold uppercase tracking-wider text-critical-700/80 mb-1.5">
              Needs attention
            </p>
            <div className="font-display font-semibold text-xl text-charcoal-900">{worst.name}</div>
            <div className="text-[14px] text-charcoal-600 mt-1">
              average risk{" "}
              <span className="font-bold text-critical-600 tabular-nums">{worst.avgRisk.toFixed(0)}%</span>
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
                <CardTitle>Compare chambers</CardTitle>
                <CardSubtitle>Average risk and stock per chamber.</CardSubtitle>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {chamberStats.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChamber(ch.id)}
                    aria-pressed={ch.id === selectedChamber}
                    className={`p-5 rounded-2xl border text-left transition-all duration-150 ${
                      ch.id === selectedChamber
                        ? "border-forest-600 ring-4 ring-forest-600/10 bg-white shadow-card"
                        : "border-cream-300 bg-cream-50 hover:border-forest-300 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-[16px] text-charcoal-900">{ch.name}</span>
                      <Badge tone={levelTone[ch.level]}>{levelLabel(ch.level)}</Badge>
                    </div>
                    <dl className="space-y-1 text-[14px]">
                      <div className="flex justify-between">
                        <dt className="text-charcoal-500">Average risk</dt>
                        <dd className="font-semibold tabular-nums">{ch.avgRisk.toFixed(0)}%</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-charcoal-500">Stock</dt>
                        <dd className="font-semibold tabular-nums">{ch.totalStock.toLocaleString()} kg</dd>
                      </div>
                    </dl>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Zones in {active.name}</CardTitle>
                <CardSubtitle>Click a zone to open it in the storage layout.</CardSubtitle>
              </div>
              <Badge tone="neutral">{active.zones.length} zones</Badge>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {active.zones.map((z) => {
                  const lvl = getAlertLevel(z.risk_pct);
                  return (
                    <button
                      key={z.id}
                      onClick={() => {
                        onSelectZone(z.id);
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
                          {z.id}
                        </span>
                        <Badge tone={levelTone[lvl]}>{levelLabel(lvl)}</Badge>
                      </div>
                      <dl className="space-y-1.5 text-[14px]">
                        <div className="flex justify-between">
                          <dt className="text-charcoal-500">Risk</dt>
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
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
