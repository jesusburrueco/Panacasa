import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

const variantClasses = {
  primary: "bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98]",
  secondary: "bg-inverse-surface text-inverse-on-surface hover:bg-black active:scale-[0.98]",
  outline:
    "bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low active:scale-[0.98]",
} as const;

const sizeClasses = {
  sm: "h-9 px-4 text-label-sm",
  md: "h-12 px-6 text-label-md",
  lg: "h-14 px-8 text-body-md font-semibold",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
