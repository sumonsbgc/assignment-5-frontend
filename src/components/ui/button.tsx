import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef, cloneElement, isValidElement } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Render the button styles on the child element instead of a <button>. */
  asChild?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-bg font-semibold hover:bg-accent-hover active:bg-accent-dark",
  secondary:
    "bg-bg-secondary text-text-primary border border-border hover:bg-bg-tertiary",
  ghost: "bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-secondary",
  danger: "bg-error text-white hover:bg-red-600",
  outline:
    "bg-transparent border border-accent text-accent hover:bg-accent hover:text-bg",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm rounded-md",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-12 px-6 text-base rounded-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", loading, disabled, children, asChild, ...props },
    ref
  ) => {
    const classes = cn(
      "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 cursor-pointer",
      "disabled:opacity-50 disabled:pointer-events-none",
      "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
      variants[variant],
      sizes[size],
      className
    );

    if (asChild && isValidElement(children)) {
      return cloneElement(children as React.ReactElement<{ className?: string }>, {
        className: cn(classes, (children as React.ReactElement<{ className?: string }>).props.className),
      });
    }

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            {children}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
