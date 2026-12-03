import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'smooth-interactive inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)] active:scale-[0.98]',
        secondary:
          'bg-[var(--bg-muted)] text-[var(--text-primary)] hover:bg-[#dfe4df] active:scale-[0.98]',
        outline:
          'border border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#b7c0b8] hover:bg-[#f2f4f1] active:scale-[0.98]',
        ghost: 'text-[var(--text-primary)] hover:bg-[var(--bg-muted)]',
        subtle:
          'bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:bg-[#d7e8e6] active:scale-[0.98]',
      },
      size: {
        default: 'min-h-[44px] px-4 py-2.5',
        sm: 'min-h-[44px] px-3.5 py-2 text-xs',
        lg: 'min-h-[48px] px-6 py-3 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-2.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
