'use client';

import { useState, type FormEvent } from 'react';
import { MapPin, Search } from 'lucide-react';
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
import { SelectField } from '@/components/ui/SelectField';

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
      className="rounded-[10px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-3 text-[var(--text-primary)] shadow-[0_22px_50px_-26px_rgba(23,26,29,0.18)] sm:p-3.5"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-end lg:gap-3">
        <div className="sm:col-span-2 lg:w-[238px] lg:shrink-0">
          <span className="mb-1.5 block text-[11px] font-medium text-[var(--text-secondary)] lg:sr-only">
            {t('purposeLabel')}
          </span>
          <div
            role="group"
            aria-label={t('purposeLabel')}
            className="flex min-h-[46px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1"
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
                    'smooth-interactive min-h-[44px] min-w-[44px] flex-1 rounded-[5px] px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap',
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
        </div>

        <div className="lg:w-[205px] lg:shrink-0">
          <label
            htmlFor="hero-type"
            className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
          >
            {t('typeLabel')}
          </label>
          <SelectField
            id="hero-type"
            surface="white"
            value={type}
            onValueChange={(val) => setType(val as PropertyType | 'all')}
            options={propertyTypes.map((option) => ({
              value: option,
              label: option === 'all' ? t('allTypes') : tProp(`types.${option}`),
            }))}
          />
        </div>

        <div className="lg:min-w-0 lg:flex-1">
          <label
            htmlFor="hero-neighborhood"
            className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
          >
            {t('neighborhoodLabel')}
          </label>
          <SelectField
            id="hero-neighborhood"
            surface="white"
            value={neighborhood}
            onValueChange={(val) => setNeighborhood(val as NeighborhoodId | 'all')}
            options={[
              { value: 'all', label: t('allNeighborhoods') },
              ...NEIGHBORHOODS.map((hood) => ({
                value: hood.id,
                label: getLocalizedText(hood.name, locale),
              })),
            ]}
          />
        </div>

        <div className="sm:col-span-2 lg:shrink-0">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="submit"
              size="default"
              className="min-h-[46px] flex-1 px-5 text-sm lg:flex-initial"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('searchAction')}</span>
            </Button>

            <Link
              href="/listings/?view=map"
              data-testid="hero-explore-map-link"
              className="smooth-interactive inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <MapPin
                className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <span>{t('exploreMap')}</span>
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
