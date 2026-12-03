import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { getLocalizedText, type NeighborhoodSummary } from '@/lib/listings/types';
import { Badge } from '@/components/ui/badge';

interface NeighborhoodGridProps {
  neighborhoods: NeighborhoodSummary[];
  locale: AppLocale;
}

export async function NeighborhoodGrid({ neighborhoods, locale }: NeighborhoodGridProps) {
  const t = await getTranslations({ locale, namespace: 'home.neighborhoods' });
  const tProp = await getTranslations({ locale, namespace: 'property' });

  return (
    <section
      aria-labelledby="neighborhoods-heading"
      className="border-t border-[var(--border-rule)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="animate-editorial max-w-2xl">
          <h2
            id="neighborhoods-heading"
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            {t('title')}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">{t('subtitle')}</p>
        </div>

        <div className="animate-editorial-delay-1 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {neighborhoods.map((hood) => (
            <Link
              key={hood.id}
              href={`/listings/?neighborhood=${hood.id}`}
              className="card-hover-frame group flex flex-col overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-canvas)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-muted)]">
                <Image
                  src={hood.image}
                  alt={getLocalizedText(hood.name, locale)}
                  width={1280}
                  height={720}
                  className="card-hover-media h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {getLocalizedText(hood.name, locale)}
                  </h3>
                  <Badge variant="neutral" className="shrink-0">
                    {t('listingsCount', { count: hood.totalCount })}
                  </Badge>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {getLocalizedText(hood.descriptor, locale)}
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--border-rule)] pt-3 text-xs">
                  <div>
                    <span className="block text-[11px] text-[var(--text-secondary)]">
                      {t('avgPerSqm')}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                      {hood.avgSalePerSqm !== null
                        ? `${formatNumber(hood.avgSalePerSqm, locale)} ${tProp('perSqm')}`
                        : t('onDemand')}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)]">
                    <span>{t('exploreArea')}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
