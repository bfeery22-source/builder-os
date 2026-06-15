import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  className?: string;
  barClassName?: string;
  size?: "sm" | "md";
}

export function Progress({ value, className, barClassName, size = "md" }: ProgressProps) {
  const h = size === "sm" ? "h-1.5" : "h-2";
  return (
    <div className={cn("w-full rounded-full bg-slate-100 dark:bg-slate-800", h, className)}>
      <div
        className={cn("rounded-full bg-orange-500 transition-all duration-500", h, barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
