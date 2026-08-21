import { HTMLAttributes } from "react";
import { cn } from "./cn";

export type ProgressTone = "success" | "warning" | "critical" | "info" | "gold";

const barClasses: Record<ProgressTone, string> = {
  success: "bg-success-500",
  warning: "bg-warning-500",
  critical: "bg-critical-500",
  info: "bg-forest-500",
  gold: "bg-gold-500",
};

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  tone?: ProgressTone;
  size?: "sm" | "md" | "lg";
}

export function Progress({
  value,
  tone = "info",
  size = "md",
  className,
  ...rest
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full bg-cream-200 rounded-full overflow-hidden", heights[size], className)}
      {...rest}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-500", barClasses[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export interface MetricBarProps {
  label: string;
  value: number;
  max?: number;
  suffix?: string;
  tone?: ProgressTone;
  valueClassName?: string;
}

export function MetricBar({
  label,
  value,
  max = 100,
  suffix = "%",
  tone = "info",
  valueClassName,
}: MetricBarProps) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[13px] font-medium text-charcoal-600">
        <span>{label}</span>
        <span className={cn("font-bold tabular-nums", valueClassName)}>
          {value}
          {suffix}
        </span>
      </div>
      <Progress value={pct} tone={tone} size="md" />
    </div>
  );
}
