import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border border-outline-variant bg-surface p-6",
          interactive &&
            "cursor-pointer transition-shadow duration-200 hover:shadow-soft-lg",
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = "Card";
