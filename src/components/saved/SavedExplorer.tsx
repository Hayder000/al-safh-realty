'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, MessageCircle, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { buildWhatsAppUrl, formatJod, getSiteUrl } from '@/lib/format';
import { getListingsByIds } from '@/lib/listings/repository';
import { getLocalizedText, type SortOption } from '@/lib/listings/types';
import { useSavedListings } from '@/lib/storage/saved-listings';
import { Button } from '@/components/ui/button';
import { ListingCard } from '@/components/listings/ListingCard';

const SORT_OPTIONS: SortOption[] = ['featured', 'price-asc', 'price-desc', 'area-desc'];

export function SavedExplorer() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('saved');
  const tFilter = useTranslations('filters');
  const { savedIds, clearAll } = useSavedListings();
  const [sort, setSort] = useState<SortOption>('featured');

  const savedListings = useMemo(() => {
    const items = getListingsByIds(savedIds);
    return items.toSorted((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.priceJod - b.priceJod;
        case 'price-desc':
          return b.priceJod - a.priceJod;
        case 'area-desc':
          return b.areaSqm - a.areaSqm;
        case 'featured':
        default:
          return 0;
      }
    });
  }, [savedIds, sort]);

  const shortlistWhatsappUrl = useMemo(() => {
    const baseUrl = getSiteUrl();
    const lines = savedListings
      .map(
        (item) =>
          `- ${getLocalizedText(item.title, locale)} (${item.refCode}) — ${formatJod(item.priceJod, locale)} — ${baseUrl}/${locale}/listings/${item.slug}/`,
      )
      .join('\n');
    return buildWhatsAppUrl(t('shortlistTemplate', { items: lines }));
  }, [locale, savedListings, t]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="animate-hero-glide flex flex-col justify-between gap-4 border-b border-[var(--border-rule)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {t('title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
          <p
            data-testid="saved-count-summary"
            className="mt-2 text-sm font-semibold text-[var(--accent-primary)] tabular-nums"
          >
            {t('count', { count: savedListings.length })}
          </p>
        </div>

        {savedListings.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <label htmlFor="saved-sort" className="sr-only">
                {tFilter('sortLabel')}
              </label>
              <select
                id="saved-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="smooth-interactive min-h-[44px] appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] ps-3.5 pe-9 text-base font-medium text-[var(--text-primary)]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {tFilter(`sortOptions.${option}`)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
            </div>

            <Button asChild>
              <a href={shortlistWhatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t('sendShortlistWhatsapp')}</span>
              </a>
            </Button>

            <Button type="button" variant="outline" onClick={clearAll}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('clearAll')}</span>
            </Button>
          </div>
        ) : null}
      </div>

      {savedListings.length === 0 ? (
        <div
          data-testid="saved-empty-state"
          className="animate-editorial-delay-1 mt-8 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-8 text-center sm:p-14"
        >
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{t('emptyTitle')}</h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('emptySubtitle')}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/listings/?purpose=sale">{t('browseSale')}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/listings/?purpose=rent">{t('browseRent')}</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="animate-editorial-delay-1 mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} headingLevel="h2" />
          ))}
        </div>
      )}
    </div>
  );
}
