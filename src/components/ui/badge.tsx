import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900",
        secondary:
          "border-transparent bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50",
        destructive:
          "border-transparent bg-red-500 text-zinc-50 dark:bg-red-900 dark:text-zinc-50",
        outline: "text-zinc-950 dark:text-zinc-50",
        europe:
          "border-transparent bg-blue-500/20 text-blue-400 dark:bg-blue-500/20 dark:text-blue-300",
        priority:
          "border-transparent bg-amber-500/20 text-amber-400 dark:bg-amber-500/20 dark:text-amber-300",
        success:
          "border-transparent bg-emerald-500/20 text-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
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
