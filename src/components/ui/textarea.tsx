import { cn } from "@/lib/utils";
import { type TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <textarea
        id={id}
        ref={ref}
        className={cn(
          "w-full rounded-lg bg-bg-secondary border border-border px-3 py-2.5 text-sm text-text-primary",
          "placeholder:text-text-muted resize-none",
          "focus:outline-none focus:border-accent",
          "disabled:opacity-50",
          "transition-colors duration-150",
          "min-h-[100px]",
          error && "border-error",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  )
);

Textarea.displayName = "Textarea";
