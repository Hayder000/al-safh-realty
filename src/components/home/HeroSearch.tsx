'use client';

import { useState, type FormEvent } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { NEIGHBORHOODS } from '@/data/neighborhoods';
import { Link, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { DEFAULT_FILTER_STATE, serializeFiltersToQuery } from '@/lib/listings/filter-params';
import {
  getLocalizedText,
  type NeighborhoodId,
  type PropertyPurpose,
  type PropertyType,
} from '@/lib/listings/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function HeroSearch() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations('home.quickSearch');
  const tProp = useTranslations('property');

  const [purpose, setPurpose] = useState<PropertyPurpose | 'all'>('sale');
  const [type, setType] = useState<PropertyType | 'all'>('all');
  const [neighborhood, setNeighborhood] = useState<NeighborhoodId | 'all'>('all');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = serializeFiltersToQuery({
      ...DEFAULT_FILTER_STATE,
      purpose,
      type,
      neighborhood,
    });
    router.push(query ? `/listings/?${query}` : '/listings/');
  };

  const purposes: Array<PropertyPurpose | 'all'> = ['sale', 'rent', 'all'];
  const propertyTypes: Array<PropertyType | 'all'> = [
    'all',
    'apartment',
    'villa',
    'office',
    'land',
  ];

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={t('label')}
      className="glass-dock rounded-[8px] border border-white/30 p-3.5 text-[var(--text-primary)] shadow-lg sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label={t('purposeLabel')}
          className="inline-flex w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1 sm:w-auto"
        >
          {purposes.map((item) => {
            const active = purpose === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setPurpose(item)}
                aria-pressed={active}
                className={cn(
                  'smooth-interactive min-h-[44px] min-w-[44px] flex-1 rounded-[5px] px-3 py-2 text-sm font-semibold whitespace-nowrap sm:flex-initial sm:px-4',
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {tProp(`purposes.${item}`)}
              </button>
            );
          })}
        </div>

        <Link
          href="/listings/?view=map"
          data-testid="hero-explore-map-link"
          className="smooth-interactive inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:w-auto"
        >
          <MapPin className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{t('exploreMap')}</span>
        </Link>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label
            htmlFor="hero-type"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            {t('typeLabel')}
          </label>
          <div className="relative">
            <select
              id="hero-type"
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType | 'all')}
              className="smooth-interactive min-h-[48px] w-full appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] ps-3.5 pe-10 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
            >
              {propertyTypes.map((option) => (
                <option key={option} value={option}>
                  {option === 'all' ? t('allTypes') : tProp(`types.${option}`)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="hero-neighborhood"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            {t('neighborhoodLabel')}
          </label>
          <div className="relative">
            <select
              id="hero-neighborhood"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value as NeighborhoodId | 'all')}
              className="smooth-interactive min-h-[48px] w-full appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] ps-3.5 pe-10 text-base font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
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

        <div className="flex items-end sm:col-span-3">
          <Button type="submit" size="lg" className="w-full">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('searchAction')}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
