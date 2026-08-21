import { useEffect, useMemo, useState } from "react";
import { ZoneData } from "../../data/simulation";
import { buildDerivedAlertForZone, formatLocalTime, getAlertLevel, AlertLevel } from "../../data/alerting";
import {
  Alert,
  Badge,
  BadgeTone,
  Button,
  Card,
  PageIntro,
  StatusDot,
  Tabs,
} from "../watermelon";

interface AlertCenterPageProps {
  zones: ZoneData[];
  acknowledgedByZoneId: Record<string, boolean>;
  onViewZone: (zoneId: string) => void;
  onAcknowledge: (zoneId: string) => void;
  onApplyAction: (zoneId: string) => void;
}

type FilterId = "all" | "critical" | "warning" | "resolved";

interface SessionRecord {
  firstSeen: number;
  resolvedAt?: number;
}

const levelMeta: Record<AlertLevel, { tone: BadgeTone; border: string; label: string }> = {
  CRITICAL: { tone: "critical", border: "border-l-critical-500", label: "Critical" },
  AT_RISK: { tone: "warning", border: "border-l-warning-500", label: "Warning" },
  WARNING: { tone: "warning", border: "border-l-warning-500", label: "Warning" },
  NORMAL: { tone: "success", border: "border-l-success-500", label: "Normal" },
};

function fmtTime(ts: number) {
  return formatLocalTime(new Date(ts));
}

export default function AlertCenterPage({
  zones,
  acknowledgedByZoneId,
  onViewZone,
  onAcknowledge,
  onApplyAction,
}: AlertCenterPageProps) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [session, setSession] = useState<Record<string, SessionRecord>>({});

  useEffect(() => {
    setSession((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const z of zones) {
        const active = getAlertLevel(z.risk_pct) !== "NORMAL";
        const cur = next[z.id];
        if (active) {
          if (!cur) {
            next[z.id] = { firstSeen: Date.now() };
            changed = true;
          } else if (cur.resolvedAt !== undefined) {
            next[z.id] = { firstSeen: Date.now() };
            changed = true;
          }
        } else if (cur && cur.resolvedAt === undefined) {
          next[z.id] = { ...cur, resolvedAt: Date.now() };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [zones]);

  const active = useMemo(
    () =>
      zones
        .map((z) => ({ zone: z, alert: buildDerivedAlertForZone(z), ack: !!acknowledgedByZoneId[z.id] }))
        .filter((x) => x.alert.level !== "NORMAL")
        .sort((a, b) => b.alert.risk_pct - a.alert.risk_pct),
    [zones, acknowledgedByZoneId]
  );

  const resolved = useMemo(
    () =>
      Object.values(session)
        .filter((r) => r.resolvedAt !== undefined && getAlertLevel(zones.find((z) => z.id === r.zoneId)?.risk_pct ?? 0) === "NORMAL")
        .sort((a, b) => (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0)),
    [session, zones]
  );

  const critCount = active.filter((a) => a.alert.level === "CRITICAL").length;
  const warnCount = active.length - critCount;

  const counts: Record<FilterId, number> = {
    all: active.length + resolved.length,
    critical: critCount,
    warning: warnCount,
    resolved: resolved.length,
  };

  const visibleActive =
    filter === "critical"
      ? active.filter((a) => a.alert.level === "CRITICAL")
      : filter === "warning"
      ? active.filter((a) => a.alert.level !== "CRITICAL")
      : filter === "resolved"
      ? []
      : active;

  return (
    <div className="space-y-8 pb-10 animate-fade-in">
      <PageIntro
        eyebrow="Alert center"
        meta={
          <>
            <StatusDot tone={critCount > 0 ? "critical" : warnCount > 0 ? "warning" : "success"} pulse={critCount > 0} />
            <span className="text-[13px] font-semibold text-charcoal-500">
              {critCount > 0
                ? `${critCount} critical · ${warnCount} warning`
                : warnCount > 0
                ? `${warnCount} warning`
                : "All clear"}
            </span>
          </>
        }
        title="What needs attention right now"
        lede="Live alerts derived from current sensor telemetry across every chamber — acknowledge them, inspect the zone, or act immediately."
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          value={filter}
          onChange={(f) => setFilter(f as FilterId)}
          items={[
            { id: "all", label: `All (${counts.all})` },
            { id: "critical", label: `Critical (${counts.critical})` },
            { id: "warning", label: `Warning (${counts.warning})` },
            { id: "resolved", label: `Resolved (${counts.resolved})` },
          ]}
        />
      </div>

      {visibleActive.length > 0 && (
        <div className="space-y-4">
          {visibleActive.map(({ zone, alert, ack }) => {
            const meta = levelMeta[alert.level];
            const rec = session[zone.id];
            return (
              <Card key={alert.zone_id} className={`!rounded-l-none border-l-4 ${meta.border} hover:shadow-lift transition-shadow`}>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-display font-semibold text-xl text-charcoal-900">{alert.zone_id}</span>
                      <Badge tone={meta.tone} dot pulse={alert.level === "CRITICAL"}>
                        {ack ? "Acknowledged" : meta.label}
                      </Badge>
                    </div>
                    <span className="text-[13px] font-medium text-charcoal-400 tabular-nums">
                      {rec ? fmtTime(rec.firstSeen) : formatLocalTime(new Date())}
                    </span>
                  </div>

                  <p className="mt-3 text-[16px] font-semibold text-charcoal-800">{alert.problem}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-charcoal-500 max-w-3xl">
                    Risk{" "}
                    <span className={`font-bold tabular-nums ${alert.level === "CRITICAL" ? "text-critical-600" : "text-warning-600"}`}>
                      {alert.risk_pct}%
                    </span>{" "}
                    · {alert.reason}
                  </p>

                  <div className="mt-2 text-[14px] text-charcoal-600">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-charcoal-400 mr-2">Action</span>
                    {alert.recommended_action}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-4 border-t border-cream-200">
                    <Button variant="secondary" size="sm" onClick={() => onViewZone(alert.zone_id)}>
                      View zone
                    </Button>
                    <Button
                      variant={ack ? "ghost" : "surface"}
                      size="sm"
                      onClick={() => onAcknowledge(alert.zone_id)}
                      disabled={ack}
                      className={!ack ? "!bg-warning-50 !text-warning-700 !border-warning-100 hover:!bg-warning-100" : ""}
                    >
                      {ack ? "Acknowledged ✓" : "Acknowledge"}
                    </Button>
                    <Button variant="accent" size="sm" onClick={() => onApplyAction(alert.zone_id)}>
                      Apply action
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {(filter === "resolved" || filter === "all") && resolved.length > 0 && (
        <div className="space-y-4">
          {(filter === "resolved" ? resolved : resolved.slice(0, 3)).map((r) => {
            const zone = zones.find((z) => z.id === r.zoneId);
            return (
              <Card key={r.zoneId} className="!rounded-l-none border-l-4 border-l-success-500 opacity-90">
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-display font-semibold text-xl text-charcoal-700">{r.zoneId}</span>
                      <Badge tone="success" dot>Resolved</Badge>
                    </div>
                    <span className="text-[13px] font-medium text-charcoal-400 tabular-nums">
                      Resolved at {fmtTime(r.resolvedAt!)}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] font-semibold text-charcoal-600">
                    Conditions returned to normal in this chamber.
                  </p>
                  <p className="mt-1 text-[14px] text-charcoal-500 tabular-nums">
                    Now {zone?.temperature_c}°C · {zone?.humidity_pct}% RH · risk {zone?.risk_pct}%
                  </p>
                  <div className="mt-5 pt-4 border-t border-cream-200">
                    <Button variant="ghost" size="sm" onClick={() => onViewZone(r.zoneId)}>
                      View zone
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {visibleActive.length === 0 && filter !== "resolved" && resolved.length === 0 && (
        <Alert tone="success" title="All clear">
          No chambers are above alert thresholds right now. Alerts appear here automatically when humidity, temperature
          or spoilage risk cross their limits.
        </Alert>
      )}

      {filter === "resolved" && resolved.length === 0 && (
        <Alert tone="info" title="Nothing resolved yet this session">
          When a chamber recovers — for example after an intervention is applied — its alert moves here with a
          resolution timestamp.
        </Alert>
      )}
    </div>
  );
}
