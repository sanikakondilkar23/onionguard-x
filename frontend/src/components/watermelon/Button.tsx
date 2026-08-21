import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "danger"
  | "ghost"
  | "surface"
  | "inverse";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-forest-700 text-cream-50 hover:bg-forest-800 active:bg-forest-950 shadow-sm",
  secondary:
    "bg-white text-forest-700 border border-forest-200 hover:border-forest-400 hover:bg-forest-50",
  accent:
    "bg-gold-500 text-charcoal-950 hover:bg-gold-600 active:bg-gold-700 shadow-sm",
  danger:
    "bg-critical-500 text-cream-50 hover:bg-critical-600 active:bg-critical-700 shadow-sm",
  ghost: "bg-transparent text-charcoal-700 hover:bg-cream-200",
  surface:
    "bg-leaf-100 text-forest-800 border border-leaf-200 hover:bg-leaf-200",
  inverse:
    "bg-cream-50 text-forest-800 hover:bg-white shadow-sm border border-cream-300",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-[13px] rounded-lg gap-1.5",
  md: "px-4 py-2.5 text-[15px] rounded-xl gap-2",
  lg: "px-6 py-3.5 text-base rounded-xl gap-2",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      className,
      children,
      disabled,
      type = "button",
      ...rest
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold whitespace-nowrap select-none",
          "transition-all duration-150 active:scale-[0.98]",
          "disabled:opacity-40 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...rest}
      >
        {loading && (
          <span
            aria-hidden
            className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
          />
        )}
        {children}
      </button>
    );
  }
);
