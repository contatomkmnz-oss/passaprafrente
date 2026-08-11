import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-600/40 focus:ring-offset-2 focus:ring-offset-background",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#e60000] text-white hover:bg-red-600",
        secondary:
          "border-transparent bg-secondary text-muted hover:bg-neutral-900",
        outline: "border-border bg-transparent text-muted",
        destructive:
          "border-transparent bg-red-950 text-red-400 hover:bg-red-900",
        success:
          "border-transparent bg-red-950 text-red-400",
        warning:
          "border-transparent bg-amber-950 text-amber-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };