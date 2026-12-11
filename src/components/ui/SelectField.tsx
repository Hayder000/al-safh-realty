'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

export interface SelectFieldOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectFieldOption[];
  placeholder?: string;
  ariaLabel?: string;
  surface?: 'white' | 'canvas';
  size?: 'default' | 'compact';
  className?: string;
  contentClassName?: string;
}

export function SelectField({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  surface = 'white',
  size = 'default',
  className,
  contentClassName,
}: SelectFieldProps) {
  const dir = useLocale() === 'ar' ? 'rtl' : 'ltr';

  return (
    <SelectPrimitive.Root dir={dir} value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          'group smooth-interactive inline-flex w-full items-center justify-between gap-2.5 rounded-[6px] border border-[var(--border-rule)] text-start text-base font-medium text-[var(--text-primary)] select-none focus-visible:border-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] data-[placeholder]:text-[var(--text-secondary)] data-[state=open]:border-[var(--accent-primary)] data-[state=open]:ring-2 data-[state=open]:ring-[#0E5A5A]/20 data-[state=open]:outline-none',
          surface === 'canvas' ? 'bg-[var(--bg-canvas)]' : 'bg-[var(--bg-surface)]',
          size === 'compact' ? 'min-h-[44px] ps-3 pe-2.5' : 'min-h-[46px] ps-3.5 pe-3',
          'hover:border-[#9fb3ae]',
          className,
        )}
      >
        <span className="min-w-0 flex-1 truncate">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[var(--accent-primary)]"
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className={cn(
            'select-popover z-[70] max-h-72 max-w-[min(calc(100vw-2rem),26rem)] min-w-[max(var(--radix-select-trigger-width),12.5rem)] overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_18px_40px_-14px_rgba(23,26,29,0.18)]',
            contentClassName,
          )}
        >
          <SelectPrimitive.Viewport className="limestone-scroll max-h-72 overflow-y-auto overscroll-contain p-1.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[5px] py-2 ps-3.5 pe-3 text-start text-base font-medium text-[var(--text-primary)] transition-colors duration-150 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-[var(--accent-soft)] data-[highlighted]:text-[var(--accent-primary)] data-[state=checked]:bg-[#edf5f4] data-[state=checked]:font-semibold data-[state=checked]:text-[var(--accent-primary)]"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="inline-flex shrink-0 items-center justify-center text-[var(--accent-primary)]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
