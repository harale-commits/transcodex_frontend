import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-border bg-surface-elevated text-foreground',
        primary: 'border-primary/30 bg-primary/10 text-[#818cf8]',
        success: 'border-success/30 bg-success/10 text-[#4ade80]',
        warning: 'border-warning/30 bg-warning/10 text-[#fbbf24]',
        destructive: 'border-destructive/30 bg-destructive/10 text-[#f87171]',
        neutral: 'border-border bg-surface-elevated text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
