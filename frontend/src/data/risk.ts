import { BadgeTone } from "../components/watermelon";

export function riskTone(riskPct: number): BadgeTone {
  if (riskPct >= 70) return "critical";
  if (riskPct >= 40) return "warning";
  return "success";
}

export function riskValueClass(riskPct: number): string {
  if (riskPct >= 70) return "text-critical-600";
  if (riskPct >= 40) return "text-warning-600";
  return "text-success-600";
}

export function statusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s === "critical") return "critical";
  if (s === "warning") return "warning";
  if (s === "monitoring") return "gold";
  return "success";
}

export function progressTone(riskPct: number): "success" | "warning" | "critical" {
  if (riskPct >= 70) return "critical";
  if (riskPct >= 40) return "warning";
  return "success";
}
