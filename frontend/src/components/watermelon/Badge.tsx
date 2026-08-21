import { HTMLAttributes } from "react";
import { cn } from "./cn";

export type BadgeTone =
  | "neutral"
  | "success"
  | "warning"
  | "critical"
  | "info"
  | "gold";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-cream-200 text-charcoal-700 ring-cream-300",
  success: "bg-success-50 text-success-700 ring-success-100",
  warning: "bg-warning-50 text-warning-700 ring-warning-100",
  critical: "bg-critical-50 text-critical-700 ring-critical-100",
  info: "bg-forest-50 text-forest-700 ring-forest-100",
  gold: "bg-gold-50 text-gold-800 ring-gold-100",
};

const dotClasses: Record<BadgeTone, string> = {
  neutral: "bg-charcoal-300",
  success: "bg-success-500",
  warning: "bg-warning-500",
  critical: "bg-critical-500",
  info: "bg-forest-500",
  gold: "bg-gold-500",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
  pulse?: boolean;
  uppercase?: boolean;
}

export function Badge({
  tone = "neutral",
  dot = false,
  pulse = false,
  uppercase = true,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ring-1 ring-inset",
        uppercase && "uppercase tracking-wide",
        toneClasses[tone],
        className
      )}
      {...rest}
    >
      {dot && (
        <span
          aria-hidden
          className={cn("w-1.5 h-1.5 rounded-full", dotClasses[tone], pulse && "animate-pulse")}
        />
      )}
      {children}
    </span>
  );
}

export interface StatusDotProps {
  tone?: BadgeTone;
  pulse?: boolean;
  className?: string;
}

export function StatusDot({ tone = "success", pulse = false, className }: StatusDotProps) {
  return (
    <span className={cn("relative inline-flex w-2.5 h-2.5", className)}>
      {pulse && (
        <span
          aria-hidden
          className={cn(
            "absolute inline-flex w-full h-full rounded-full opacity-60 animate-ping",
            dotClasses[tone]
          )}
        />
      )}
      <span
        aria-hidden
        className={cn("relative inline-flex w-2.5 h-2.5 rounded-full", dotClasses[tone])}
      />
    </span>
  );
}
