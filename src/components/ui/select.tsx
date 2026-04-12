import { cn } from "@/lib/utils";
import { type SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, children, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <select
        id={id}
        ref={ref}
        className={cn(
          "h-10 w-full rounded-lg bg-bg-secondary border border-border px-3 text-sm text-text-primary",
          "focus:outline-none focus:border-accent",
          "disabled:opacity-50",
          "transition-colors duration-150",
          "appearance-none cursor-pointer",
          error && "border-error",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  )
);

Select.displayName = "Select";
