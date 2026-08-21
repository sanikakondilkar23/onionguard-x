import { ReactNode } from "react";
import { cn } from "./cn";

export interface TooltipProps {
  label: string;
  children: ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

export function Tooltip({ label, children, side = "top", className }: TooltipProps) {
  return (
    <span className={cn("relative inline-flex group/tt", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap",
          "bg-charcoal-900 text-cream-100 text-[12px] font-semibold px-2.5 py-1.5 rounded-lg shadow-lift",
          "opacity-0 translate-y-1 group-hover/tt:opacity-100 group-hover/tt:translate-y-0 transition-all duration-150",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2"
        )}
      >
        {label}
      </span>
    </span>
  );
}
