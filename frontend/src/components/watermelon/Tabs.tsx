import { cn } from "./cn";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}

export function Tabs<T extends string>({ items, value, onChange, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 bg-cream-200/80 border border-cream-300 rounded-xl p-1",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "px-4 py-2 rounded-lg text-[14px] font-semibold transition-all duration-150 whitespace-nowrap",
              active
                ? "bg-white text-forest-800 shadow-sm"
                : "text-charcoal-500 hover:text-charcoal-800"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
