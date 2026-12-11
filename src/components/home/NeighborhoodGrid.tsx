'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import {
  getLocalizedText,
  type NeighborhoodId,
  type NeighborhoodSummary,
} from '@/lib/listings/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface NeighborhoodGridProps {
  neighborhoods: NeighborhoodSummary[];
  locale: AppLocale;
}

export function NeighborhoodGrid({ neighborhoods, locale }: NeighborhoodGridProps) {
  const t = useTranslations('home.neighborhoods');
  const tProp = useTranslations('property');
  const [activeId, setActiveId] = useState<NeighborhoodId>(neighborhoods[0]?.id ?? 'abdoun');

  const active = neighborhoods.find((hood) => hood.id === activeId) ?? neighborhoods[0];
  if (!active) return null;

  const activeName = getLocalizedText(active.name, locale);

  return (
    <section
      aria-labelledby="neighborhoods-heading"
      data-testid="corridor-spotlight-section"
      className="scroll-mt-24 border-t border-[var(--border-rule)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="animate-editorial max-w-2xl">
          <h2
            id="neighborhoods-heading"
            className="font-display-editorial text-3xl text-[var(--text-primary)] sm:text-4xl"
          >
            {t('title')}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">{t('subtitle')}</p>
        </div>

        <div className="animate-editorial-delay-1 mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div
            role="group"
            aria-label={t('title')}
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-5 lg:flex lg:flex-col lg:gap-1.5"
          >
            {neighborhoods.map((hood) => {
              const selected = hood.id === active.id;
              return (
                <button
                  key={hood.id}
                  type="button"
                  data-testid={`corridor-tab-${hood.id}`}
                  aria-pressed={selected}
                  onClick={() => setActiveId(hood.id)}
                  onMouseEnter={() => setActiveId(hood.id)}
                  className={cn(
                    'smooth-interactive flex min-h-[46px] items-center justify-between gap-2 rounded-[6px] border px-3 py-2.5 text-start',
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs'
                      : 'border-[var(--border-rule)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[#b7c0b8] hover:bg-[var(--bg-muted)]',
                  )}
                >
                  <span className="truncate text-xs font-semibold sm:text-sm">
                    {getLocalizedText(hood.name, locale)}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 font-mono text-[11px] font-medium tabular-nums',
                      selected ? 'text-white/90' : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {formatNumber(hood.totalCount, locale)}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            data-testid="corridor-spotlight-panel"
            aria-live="polite"
            className="overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] lg:col-span-7"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-muted)]">
              <Image
                src={active.image}
                alt={activeName}
                width={1200}
                height={750}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  data-testid="corridor-spotlight-title"
                  className="font-display-editorial text-2xl text-[var(--text-primary)] sm:text-[1.9rem]"
                >
                  {activeName}
                </h3>
                <Badge variant="neutral">{tProp(`cities.${active.city}`)}</Badge>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {getLocalizedText(active.descriptor, locale)}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 border-y border-[var(--border-rule)] py-4 sm:grid-cols-3">
                <div>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {t('listingsCount', { count: active.totalCount })}
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
                    {formatNumber(active.totalCount, locale)}
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {t('saleRentSplit')}
                  </span>
                  <span
                    dir="ltr"
                    className="mt-1 inline-block font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums"
                  >
                    {formatNumber(active.saleCount, locale)} /{' '}
                    {formatNumber(active.rentCount, locale)}
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {t('avgPerSqm')}
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[var(--accent-primary)] tabular-nums">
                    {active.avgSalePerSqm !== null
                      ? `${formatNumber(active.avgSalePerSqm, locale)} ${tProp('perSqm')}`
                      : t('onDemand')}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/listings/?neighborhood=${active.id}`}
                  data-testid="corridor-spotlight-listings-link"
                  className="smooth-interactive inline-flex min-h-[46px] items-center gap-2 rounded-[6px] bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <span>{t('exploreArea', { name: activeName })}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Link>

                <Link
                  href={`/listings/?neighborhood=${active.id}&view=map`}
                  data-testid="corridor-spotlight-map-link"
                  className="smooth-interactive inline-flex min-h-[46px] items-center gap-2 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  <Compass
                    className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <span>{t('exploreOnMap')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
