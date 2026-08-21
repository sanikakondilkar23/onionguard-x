import { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

const alertStyles: Record<
  "info" | "success" | "warning" | "critical",
  { wrap: string; title: string; body: string; dot: string }
> = {
  info: {
    wrap: "bg-forest-50 border-forest-200",
    title: "text-forest-800",
    body: "text-forest-700/80",
    dot: "bg-forest-500",
  },
  success: {
    wrap: "bg-success-50 border-success-100",
    title: "text-success-700",
    body: "text-success-600/90",
    dot: "bg-success-500",
  },
  warning: {
    wrap: "bg-warning-50 border-warning-100",
    title: "text-warning-700",
    body: "text-warning-600/90",
    dot: "bg-warning-500",
  },
  critical: {
    wrap: "bg-critical-50 border-critical-100",
    title: "text-critical-700",
    body: "text-critical-600/90",
    dot: "bg-critical-500",
  },
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: keyof typeof alertStyles;
  title?: ReactNode;
  actions?: ReactNode;
}

export function Alert({
  tone = "info",
  title,
  actions,
  className,
  children,
  ...rest
}: AlertProps) {
  const s = alertStyles[tone];
  return (
    <div
      role="status"
      className={cn("rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4", s.wrap, className)}
      {...rest}
    >
      <div className="flex items-start gap-3 min-w-0">
        <span aria-hidden className={cn("mt-[7px] w-2.5 h-2.5 rounded-full shrink-0", s.dot)} />
        <div className="min-w-0">
          {title && (
            <div className={cn("font-bold text-[15px] leading-snug", s.title)}>{title}</div>
          )}
          {children && (
            <div className={cn("text-[14px] leading-relaxed mt-0.5", s.body)}>{children}</div>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0 sm:ml-auto">{actions}</div>}
    </div>
  );
}
