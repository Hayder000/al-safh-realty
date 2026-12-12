'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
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
  const tFilters = useTranslations('filters');

  const [open, setOpen] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const syncScrollIndicators = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const hasOverflow = el.scrollHeight - el.clientHeight > 4;
    setCanScrollUp(hasOverflow && el.scrollTop > 4);
    setCanScrollDown(hasOverflow && el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  }, []);

  useEffect(() => {
    if (!open) return;
    let nestedFrame = 0;
    const frameId = window.requestAnimationFrame(() => {
      syncScrollIndicators();
      nestedFrame = window.requestAnimationFrame(syncScrollIndicators);
    });
    return () => {
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(nestedFrame);
    };
  }, [open, options.length, syncScrollIndicators]);

  return (
    <SelectPrimitive.Root
      dir={dir}
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setCanScrollUp(false);
          setCanScrollDown(false);
        }
      }}
      value={value}
      onValueChange={onValueChange}
    >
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
            'select-popover z-[70] flex max-h-[min(22rem,var(--radix-select-content-available-height))] max-w-[min(calc(100vw-2rem),26rem)] min-w-[max(var(--radix-select-trigger-width),13rem)] flex-col overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_18px_40px_-14px_rgba(23,26,29,0.20)]',
            contentClassName,
          )}
        >
          {canScrollUp ? (
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center justify-center gap-1.5 border-b border-[var(--border-rule)] bg-[#f2f6f5] px-3 py-1 text-[11px] font-medium text-[var(--accent-primary)]"
            >
              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
              <span>{tFilters('moreOptionsAbove')}</span>
            </div>
          ) : null}

          <SelectPrimitive.Viewport
            ref={viewportRef}
            onScroll={syncScrollIndicators}
            className="limestone-scroll flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain p-1.5"
          >
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-[5px] bg-transparent py-2 ps-3.5 pe-3 text-start text-base font-medium text-[var(--text-primary)] transition-colors duration-150 outline-none select-none focus:outline-none focus-visible:outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-[var(--accent-soft)] data-[highlighted]:text-[var(--accent-primary)] data-[highlighted]:ring-1 data-[highlighted]:ring-[var(--accent-primary)]/25 data-[highlighted]:ring-inset data-[state=checked]:font-semibold data-[state=checked]:text-[var(--accent-primary)]"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="inline-flex shrink-0 items-center justify-center text-[var(--accent-primary)]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>

          {canScrollDown ? (
            <div
              aria-hidden="true"
              data-testid="select-scroll-down-hint"
              className="flex shrink-0 items-center justify-center gap-1.5 border-t border-[var(--border-rule)] bg-[#f2f6f5] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent-primary)]"
            >
              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              <span>{tFilters('moreOptionsBelow')}</span>
            </div>
          ) : null}
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
