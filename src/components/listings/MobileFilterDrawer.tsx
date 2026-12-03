'use client';

import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { filterAndSortListings } from '@/lib/listings/repository';
import { DEFAULT_FILTER_STATE, countActiveFilters } from '@/lib/listings/filter-params';
import type { ListingFilterState } from '@/lib/listings/types';
import { Button } from '@/components/ui/button';
import {
  BottomSheetContent,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FilterFields } from './FilterFields';

interface MobileFilterDrawerProps {
  filters: ListingFilterState;
  onApply: (next: ListingFilterState) => void;
  onReset: () => void;
}

export function MobileFilterDrawer({ filters, onApply, onReset }: MobileFilterDrawerProps) {
  const t = useTranslations('filters');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ListingFilterState>(filters);

  const activeCount = countActiveFilters(filters);
  const previewCount = filterAndSortListings(draft).length;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(filters);
    }
    setOpen(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          data-testid="mobile-filter-trigger"
          className="smooth-interactive inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{t('openFilters')}</span>
          {activeCount > 0 ? (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-1.5 text-[11px] font-bold text-white tabular-nums">
              {activeCount}
            </span>
          ) : null}
        </button>
      </DialogTrigger>

      <BottomSheetContent>
        <div className="flex items-center justify-between border-b border-[var(--border-rule)] px-4 py-3.5">
          <div>
            <DialogTitle className="text-base font-bold text-[var(--text-primary)]">
              {t('title')}
            </DialogTitle>
            <DialogDescription className="text-xs text-[var(--text-secondary)]">
              {t('resultsCount', { count: previewCount })}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button
              type="button"
              aria-label={t('title')}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </DialogClose>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4">
          <FilterFields
            filters={draft}
            onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
            idPrefix="mobile-filter"
          />
        </div>

        <div className="flex items-center gap-3 border-t border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraft({ ...DEFAULT_FILTER_STATE, sort: filters.sort });
              onReset();
              setOpen(false);
            }}
            className="flex-1"
          >
            {t('reset')}
          </Button>
          <Button
            type="button"
            data-testid="mobile-filter-apply"
            onClick={() => {
              onApply(draft);
              setOpen(false);
            }}
            className="flex-[2]"
          >
            {t('applyFilters', { count: previewCount })}
          </Button>
        </div>
      </BottomSheetContent>
    </Dialog>
  );
}
