import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-xs font-medium leading-none',
  {
    variants: {
      variant: {
        neutral: 'border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
        muted: 'border-transparent bg-[var(--bg-muted)] text-[var(--text-primary)]',
        accent: 'border-[#c5dedb] bg-[var(--accent-soft)] text-[var(--accent-primary)]',
        solid: 'border-transparent bg-[var(--accent-primary)] text-white',
        demo: 'border-[var(--demo-border)] bg-[var(--demo-bg)] text-[var(--demo-ink)]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
