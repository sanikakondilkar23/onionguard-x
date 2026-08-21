import {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { cn } from "./cn";

const controlBase =
  "w-full bg-white border border-cream-300 rounded-xl px-4 py-3 text-[15px] font-medium text-charcoal-900 " +
  "placeholder:text-charcoal-300 transition-colors duration-150 " +
  "hover:border-cream-400 focus:border-forest-500 focus:outline-none focus:ring-4 focus:ring-forest-500/10 " +
  "disabled:bg-cream-100 disabled:text-charcoal-400";

export function Label({
  className,
  ...rest
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block text-[13px] font-bold uppercase tracking-[0.06em] text-charcoal-500 mb-1.5",
        className
      )}
      {...rest}
    />
  );
}

export interface FieldProps {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, children, className }: FieldProps) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] text-charcoal-500">{hint}</p>}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, ...rest }: InputProps) {
  return <input className={cn(controlBase, className)} {...rest} />;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ className, children, ...rest }: SelectProps) {
  return (
    <select className={cn(controlBase, "appearance-none pr-10 cursor-pointer", className)} {...rest}>
      {children}
    </select>
  );
}
