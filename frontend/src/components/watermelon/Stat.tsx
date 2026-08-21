import { ReactNode } from "react";
import { cn } from "./cn";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
  tone?: "default" | "success" | "warning" | "critical" | "gold" | "inverse";
  className?: string;
}

const valueTones: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-charcoal-900",
  success: "text-success-600",
  warning: "text-warning-600",
  critical: "text-critical-600",
  gold: "text-gold-600",
  inverse: "text-cream-50",
};

export function StatCard({
  label,
  value,
  unit,
  hint,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-cream-300/80 shadow-card p-5 flex flex-col gap-1",
        className
      )}
    >
      <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-charcoal-500">
        {label}
      </span>
      <span
        className={cn(
          "font-display font-semibold text-metric tabular-nums leading-none mt-1",
          valueTones[tone]
        )}
      >
        {value}
        {unit && (
          <span className="text-lg font-sans font-bold text-charcoal-400 ml-1.5">{unit}</span>
        )}
      </span>
      {hint && <span className="text-[13px] text-charcoal-500 mt-1">{hint}</span>}
    </div>
  );
}

export interface PageIntroProps {
  eyebrow?: string;
  title: string;
  lede?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function PageIntro({
  eyebrow,
  title,
  lede,
  actions,
  meta,
  className,
}: PageIntroProps) {
  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-cream-300/70",
        className
      )}
    >
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold-600">
              {eyebrow}
            </span>
            {meta}
          </div>
        )}
        <h2 className="font-display font-semibold text-section text-charcoal-950 text-balance">
          {title}
        </h2>
        {lede && (
          <p className="text-[17px] text-charcoal-600 leading-relaxed mt-3">{lede}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
    </div>
  );
}
