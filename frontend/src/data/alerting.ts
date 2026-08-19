import { ZoneData } from "./simulation";

export type AlertLevel = "NORMAL" | "WARNING" | "AT_RISK" | "CRITICAL";

export interface ZoneDerivedAlert {
  zone_id: string;
  level: AlertLevel;
  problem: string;
  risk_pct: number;
  reason: string;
  recommended_action: string;
}

export function getAlertLevel(riskPct: number): AlertLevel {
  if (riskPct >= 80) return "CRITICAL";
  if (riskPct >= 60) return "AT_RISK";
  if (riskPct >= 40) return "WARNING";
  return "NORMAL";
}

export function computeRecommendedAction(zone: ZoneData): { problem: string; reason: string; recommended_action: string } {
  const humidityHigh = zone.humidity_pct >= 80;
  const humidityElevated = zone.humidity_pct >= 70;
  const tempHigh = zone.temperature_c >= 29;
  const airflowLow = zone.airflow === "LOW";
  const moistureHigh = zone.moisture === "High";

  if (humidityHigh) {
    return {
      problem: "Humidity above safe threshold.",
      reason: "High relative humidity increases condensation and accelerates sprouting/microbial risk.",
      recommended_action: "Increase ventilation and activate fan to restore airflow.",
    };
  }

  if (tempHigh) {
    return {
      problem: "Temperature drift above safe threshold.",
      reason: "Elevated temperature speeds spoilage kinetics and worsens moisture retention.",
      recommended_action: "Increase airflow and open ventilation to cool the micro-climate.",
    };
  }

  if (airflowLow || moistureHigh || humidityElevated) {
    return {
      problem: "Spoilage risk driven by stagnant airflow / elevated moisture.",
      reason: "Stagnant airflow and elevated moisture reduce evaporation and increase surface dampness.",
      recommended_action: "Open ventilation and keep fan ON to break the stagnant micro-layer.",
    };
  }

  return {
    problem: "Spoilage risk slightly elevated.",
    reason: "Minor climate drift detected. Monitoring is recommended until intervention is needed.",
    recommended_action: "Maintain airflow and monitor humidity/temperature trends.",
  };
}

export function buildDerivedAlertForZone(zone: ZoneData): ZoneDerivedAlert {
  const level = getAlertLevel(zone.risk_pct);
  const { problem, reason, recommended_action } = computeRecommendedAction(zone);
  return {
    zone_id: zone.id,
    level,
    problem,
    risk_pct: zone.risk_pct,
    reason,
    recommended_action,
  };
}

export function buildDerivedAlertsForZones(zones: ZoneData[]): ZoneDerivedAlert[] {
  return zones.map(buildDerivedAlertForZone);
}

export function computeEstimatedShelfLifeDays(createdAtISO: string | undefined, shelfLifeTotalDays: number): number {
  if (!createdAtISO) return shelfLifeTotalDays;
  const dt = new Date(createdAtISO);
  if (Number.isNaN(dt.getTime())) return shelfLifeTotalDays;

  const ageMs = Date.now() - dt.getTime();
  const ageDays = Math.max(0, Math.floor(ageMs / (1000 * 60 * 60 * 24)));
  return Math.max(0, shelfLifeTotalDays - ageDays);
}

export function formatLocalTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

