'use client';

import { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { Check, ChevronDown, List, Map as MapIcon, RotateCcw, Share2, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import {
  DEFAULT_FILTER_STATE,
  countActiveFilters,
  parseFiltersFromSearchParams,
  serializeFiltersToQuery,
} from '@/lib/listings/filter-params';
import { filterAndSortListings } from '@/lib/listings/repository';
import {
  getLocalizedText,
  type Listing,
  type ListingFilterState,
  type SortOption,
} from '@/lib/listings/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { FilterFields } from './FilterFields';
import { ListingCard } from './ListingCard';
import { MobileFilterDrawer } from './MobileFilterDrawer';

const ListingsMap = dynamic(() => import('@/components/map/ListingsMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[380px] w-full items-center justify-center rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-muted)] text-sm text-[var(--text-secondary)]">
      …
    </div>
  ),
});

const SORT_OPTIONS: SortOption[] = ['featured', 'price-asc', 'price-desc', 'area-desc', 'newest'];

export function ListingsExplorer() {
  const locale = useLocale() as AppLocale;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const t = useTranslations('filters');
  const tProp = useTranslations('property');
  const tMap = useTranslations('map');

  const filters = useMemo(() => parseFiltersFromSearchParams(searchParams), [searchParams]);
  const results = useMemo(() => filterAndSortListings(filters), [filters]);
  const activeCount = useMemo(() => countActiveFilters(filters), [filters]);

  const [mobileView, setMobileView] = useState<'list' | 'map'>(() =>
    searchParams.get('view') === 'map' ? 'map' : 'list',
  );
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState<{ id: string; nonce: number } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const commitFilters = useCallback(
    (next: ListingFilterState) => {
      const query = serializeFiltersToQuery(next);
      const basePath = pathname.endsWith('/') ? pathname : `${pathname}/`;
      router.replace(query ? `${basePath}?${query}` : basePath, { scroll: false });
    },
    [pathname, router],
  );

  const updateFilters = useCallback(
    (patch: Partial<ListingFilterState>) => {
      commitFilters({ ...filters, ...patch });
    },
    [commitFilters, filters],
  );

  const resetFilters = useCallback(() => {
    commitFilters({ ...DEFAULT_FILTER_STATE, sort: filters.sort });
    setSelectedId(null);
  }, [commitFilters, filters.sort]);

  const handleShareSearch = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const handleLocateListing = useCallback((listing: Listing) => {
    setSelectedId(listing.id);
    setHighlightedId(listing.id);
    setFocusTrigger((prev) => ({ id: listing.id, nonce: (prev?.nonce ?? 0) + 1 }));
    setMobileView('map');
  }, []);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];

    if (filters.purpose !== 'all') {
      chips.push({
        key: 'purpose',
        label: tProp(`purposes.${filters.purpose}`),
        clear: () => updateFilters({ purpose: 'all' }),
      });
    }
    if (filters.type !== 'all') {
      chips.push({
        key: 'type',
        label: tProp(`types.${filters.type}`),
        clear: () => updateFilters({ type: 'all' }),
      });
    }
    if (filters.neighborhood !== 'all') {
      chips.push({
        key: 'neighborhood',
        label: getLocalizedText(NEIGHBORHOOD_MAP[filters.neighborhood].name, locale),
        clear: () => updateFilters({ neighborhood: 'all' }),
      });
    }
    if (typeof filters.minPrice === 'number') {
      chips.push({
        key: 'minPrice',
        label: `${t('minPrice')}: ${formatNumber(filters.minPrice, locale)} JOD`,
        clear: () => updateFilters({ minPrice: undefined }),
      });
    }
    if (typeof filters.maxPrice === 'number') {
      chips.push({
        key: 'maxPrice',
        label: `${t('maxPrice')}: ${formatNumber(filters.maxPrice, locale)} JOD`,
        clear: () => updateFilters({ maxPrice: undefined }),
      });
    }
    if (filters.beds !== 'any') {
      chips.push({
        key: 'beds',
        label: `${t('bedrooms')}: ${filters.beds}`,
        clear: () => updateFilters({ beds: 'any' }),
      });
    }
    if (typeof filters.minArea === 'number') {
      chips.push({
        key: 'minArea',
        label: `${t('minArea')}: ${formatNumber(filters.minArea, locale)} ${tProp('sqmUnit')}`,
        clear: () => updateFilters({ minArea: undefined }),
      });
    }
    if (typeof filters.maxArea === 'number') {
      chips.push({
        key: 'maxArea',
        label: `${t('maxArea')}: ${formatNumber(filters.maxArea, locale)} ${tProp('sqmUnit')}`,
        clear: () => updateFilters({ maxArea: undefined }),
      });
    }
    if (filters.furnished !== 'any') {
      chips.push({
        key: 'furnished',
        label: tProp(`furnished.${filters.furnished}`),
        clear: () => updateFilters({ furnished: 'any' }),
      });
    }
    if (filters.q.trim()) {
      chips.push({
        key: 'q',
        label: `"${filters.q.trim()}"`,
        clear: () => updateFilters({ q: '' }),
      });
    }
    return chips;
  }, [filters, locale, t, tProp, updateFilters]);

  const effectiveSelectedId =
    selectedId && results.some((item) => item.id === selectedId) ? selectedId : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="animate-hero-glide flex flex-col justify-between gap-4 border-b border-[var(--border-rule)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {t('title')}
          </h1>
          <p
            aria-live="polite"
            data-testid="results-count"
            className="mt-1.5 text-sm font-medium text-[var(--text-secondary)] tabular-nums"
          >
            {t('resultsCount', { count: results.length })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={handleShareSearch}>
            {copiedUrl ? (
              <>
                <Check className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{t('linkCopied')}</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('shareSearch')}</span>
              </>
            )}
          </Button>

          {activeCount > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('reset')}</span>
            </Button>
          ) : null}

          <div className="relative hidden lg:block">
            <label htmlFor="desktop-sort" className="sr-only">
              {t('sortLabel')}
            </label>
            <select
              id="desktop-sort"
              value={filters.sort}
              onChange={(e) => updateFilters({ sort: e.target.value as SortOption })}
              className="smooth-interactive min-h-[44px] appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] ps-3.5 pe-9 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`sortOptions.${option}`)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Desktop Filter Panel */}
      <div className="animate-editorial-delay-1 mt-5 hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-4 lg:block">
        <FilterFields
          filters={filters}
          onChange={updateFilters}
          idPrefix="desktop-filter"
          compactDesktop
        />
      </div>

      {/* Mobile Sticky Control Bar: List/Map Toggle + Bottom Filter Drawer + Sort */}
      <div className="glass-surface sticky top-16 z-30 -mx-4 mt-4 border-y border-[var(--border-rule)] px-4 py-2.5 sm:-mx-6 sm:px-6 lg:hidden">
        <div className="animate-editorial-delay-1 flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label={t('viewMode.list')}
            className="inline-flex rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-1"
          >
            <button
              type="button"
              data-testid="mobile-view-list"
              aria-pressed={mobileView === 'list'}
              onClick={() => setMobileView('list')}
              className={cn(
                'smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] px-3 text-sm font-semibold',
                mobileView === 'list'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>{t('viewMode.list')}</span>
            </button>
            <button
              type="button"
              data-testid="mobile-view-map"
              aria-pressed={mobileView === 'map'}
              onClick={() => setMobileView('map')}
              className={cn(
                'smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] px-3 text-sm font-semibold',
                mobileView === 'map'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t('viewMode.map')}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <MobileFilterDrawer filters={filters} onApply={commitFilters} onReset={resetFilters} />

            <div className="relative">
              <label htmlFor="mobile-sort" className="sr-only">
                {t('sortLabel')}
              </label>
              <select
                id="mobile-sort"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value as SortOption })}
                className="smooth-interactive min-h-[44px] max-w-[155px] appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] ps-3 pe-8 text-base font-medium text-[var(--text-primary)]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t(`sortOptions.${option}`)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              aria-label={t('clearOneFilter', { filter: chip.label })}
              className="smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}

      {/* Main Split Workspace (Desktop) / Toggled View (Mobile) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={cn('lg:col-span-7', mobileView === 'list' ? 'block' : 'hidden lg:block')}>
          {results.length === 0 ? (
            <div
              data-testid="empty-results-state"
              className="animate-editorial-delay-2 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-8 text-center sm:p-12"
            >
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{t('emptyTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                {t('emptySubtitle')}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Button type="button" onClick={resetFilters}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t('reset')}</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="animate-editorial-delay-2 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {results.map((listing, idx) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  headingLevel="h2"
                  priority={idx < 2}
                  isHighlighted={highlightedId === listing.id || effectiveSelectedId === listing.id}
                  onHoverChange={setHighlightedId}
                  onLocate={handleLocateListing}
                />
              ))}
            </div>
          )}
        </div>

        <div className={cn('lg:col-span-5', mobileView === 'map' ? 'block' : 'hidden lg:block')}>
          <div className="flex flex-col gap-2.5 lg:sticky lg:top-20 lg:h-[calc(100svh-6.5rem)]">
            <div
              data-testid="map-legend"
              className="animate-editorial-delay-2 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)]"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-3 w-5 rounded-full border border-white bg-[var(--accent-primary)] shadow-xs"
                  aria-hidden="true"
                />
                <span>{tMap('legendSale')}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-3 w-5 rounded-full border border-white bg-[var(--accent-rent)] shadow-xs"
                  aria-hidden="true"
                />
                <span>{tMap('legendRent')}</span>
              </span>
            </div>

            <div className="animate-editorial-delay-2 h-[58svh] min-h-[360px] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1">
              <ListingsMap
                listings={results}
                highlightedId={highlightedId}
                selectedId={effectiveSelectedId}
                focusTrigger={focusTrigger}
                onSelectListing={setSelectedId}
                onHoverListing={setHighlightedId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
