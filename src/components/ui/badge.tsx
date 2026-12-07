import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#D9F99D]/25 bg-[#D9F99D]/10 text-[#D9F99D]",
        solid:
          "border-transparent bg-[#D9F99D] text-[#0B0F17] font-bold",
        secondary:
          "border-[#1F2937] bg-[#0B0F17]/70 text-[#A1A1AA]",
        outline:
          "border-[#1F2937] bg-transparent text-[#FAFAFA]",
        destructive:
          "border-red-500/30 bg-red-500/10 text-red-400",
        success:
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
        warning:
          "border-amber-500/30 bg-amber-500/10 text-amber-300",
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
