'use client';

import { ChevronDown, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { NEIGHBORHOODS } from '@/data/neighborhoods';
import type { AppLocale } from '@/i18n/routing';
import {
  getLocalizedText,
  type BedroomsFilter,
  type FurnishedFilter,
  type ListingFilterState,
  type NeighborhoodId,
  type PropertyPurpose,
  type PropertyType,
} from '@/lib/listings/types';
import { cn } from '@/lib/utils';

interface FilterFieldsProps {
  filters: ListingFilterState;
  onChange: (patch: Partial<ListingFilterState>) => void;
  idPrefix: string;
  compactDesktop?: boolean;
}

const PURPOSES: Array<PropertyPurpose | 'all'> = ['all', 'sale', 'rent'];
const PROPERTY_TYPES: Array<PropertyType | 'all'> = ['all', 'apartment', 'villa', 'office', 'land'];
const BEDROOM_OPTIONS: BedroomsFilter[] = ['any', '1', '2', '3', '4+'];
const FURNISHED_OPTIONS: FurnishedFilter[] = ['any', 'yes', 'no'];

export function FilterFields({
  filters,
  onChange,
  idPrefix,
  compactDesktop = false,
}: FilterFieldsProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('filters');
  const tProp = useTranslations('property');

  const parseNumberInput = (raw: string): number | undefined => {
    if (!raw.trim()) return undefined;
    const val = Number.parseInt(raw, 10);
    return Number.isFinite(val) && val > 0 ? val : undefined;
  };

  return (
    <div
      className={cn('grid gap-4', compactDesktop ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1')}
    >
      <div className={compactDesktop ? 'md:col-span-4' : undefined}>
        <label
          htmlFor={`${idPrefix}-q`}
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {t('searchKeyword')}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            id={`${idPrefix}-q`}
            type="search"
            enterKeyHint="search"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder={t('searchKeyword')}
            className="smooth-interactive min-h-[44px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] ps-9 pe-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {t('purpose')}
        </span>
        <div
          role="group"
          aria-label={t('purpose')}
          className="flex rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1"
        >
          {PURPOSES.map((purpose) => {
            const active = filters.purpose === purpose;
            return (
              <button
                key={purpose}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ purpose })}
                className={cn(
                  'smooth-interactive min-h-[44px] min-w-[44px] flex-1 rounded-[4px] px-2 text-xs font-semibold whitespace-nowrap sm:text-sm',
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {tProp(`purposes.${purpose}`)}
              </button>
            );
          })}
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-2' : undefined}>
        <label
          htmlFor={`${idPrefix}-type`}
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {t('type')}
        </label>
        <div className="relative">
          <select
            id={`${idPrefix}-type`}
            value={filters.type}
            onChange={(e) => onChange({ type: e.target.value as PropertyType | 'all' })}
            className="smooth-interactive min-h-[46px] w-full appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] ps-3 pe-9 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
          >
            {PROPERTY_TYPES.map((typeOption) => (
              <option key={typeOption} value={typeOption}>
                {tProp(`types.${typeOption}`)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <label
          htmlFor={`${idPrefix}-neighborhood`}
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {t('neighborhood')}
        </label>
        <div className="relative">
          <select
            id={`${idPrefix}-neighborhood`}
            value={filters.neighborhood}
            onChange={(e) => onChange({ neighborhood: e.target.value as NeighborhoodId | 'all' })}
            className="smooth-interactive min-h-[46px] w-full appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] ps-3 pe-9 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
          >
            <option value="all">{t('allNeighborhoods')}</option>
            {NEIGHBORHOODS.map((hood) => (
              <option key={hood.id} value={hood.id}>
                {getLocalizedText(hood.name, locale)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {t('priceRange')}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            aria-label={t('minPrice')}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.minPrice ?? ''}
            onChange={(e) => onChange({ minPrice: parseNumberInput(e.target.value) })}
            placeholder={t('minPrice')}
            className="min-h-[44px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
          />
          <input
            aria-label={t('maxPrice')}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.maxPrice ?? ''}
            onChange={(e) => onChange({ maxPrice: parseNumberInput(e.target.value) })}
            placeholder={t('maxPrice')}
            className="min-h-[44px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {t('areaRange')}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            aria-label={t('minArea')}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.minArea ?? ''}
            onChange={(e) => onChange({ minArea: parseNumberInput(e.target.value) })}
            placeholder={t('minArea')}
            className="min-h-[44px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
          />
          <input
            aria-label={t('maxArea')}
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.maxArea ?? ''}
            onChange={(e) => onChange({ maxArea: parseNumberInput(e.target.value) })}
            placeholder={t('maxArea')}
            className="min-h-[44px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {t('bedrooms')}
        </span>
        <div
          role="group"
          aria-label={t('bedrooms')}
          className="flex rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1"
        >
          {BEDROOM_OPTIONS.map((bed) => {
            const active = filters.beds === bed;
            const label = bed === 'any' ? t('anyBeds') : bed === '4+' ? t('bedsPlus') : bed;
            return (
              <button
                key={bed}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ beds: bed })}
                className={cn(
                  'smooth-interactive min-h-[44px] flex-1 rounded-[4px] px-2 text-xs font-semibold whitespace-nowrap tabular-nums sm:text-sm',
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={compactDesktop ? 'md:col-span-3' : undefined}>
        <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {t('furnished')}
        </span>
        <div
          role="group"
          aria-label={t('furnished')}
          className="flex rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1"
        >
          {FURNISHED_OPTIONS.map((furn) => {
            const active = filters.furnished === furn;
            return (
              <button
                key={furn}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ furnished: furn })}
                className={cn(
                  'smooth-interactive min-h-[44px] min-w-[44px] flex-1 rounded-[4px] px-2 text-xs font-semibold whitespace-nowrap sm:text-sm',
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {tProp(`furnished.${furn}`)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
