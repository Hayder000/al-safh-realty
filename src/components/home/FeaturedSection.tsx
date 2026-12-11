import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import type { Listing } from '@/lib/listings/types';
import { ListingCard } from '@/components/listings/ListingCard';

interface FeaturedSectionProps {
  listings: Listing[];
  locale: AppLocale;
}

export async function FeaturedSection({ listings, locale }: FeaturedSectionProps) {
  const t = await getTranslations({ locale, namespace: 'home.featured' });
  const lead = listings[0];
  const companions = listings.slice(1, 3);
  const trailing = listings.slice(3, 6);

  return (
    <section
      aria-labelledby="featured-heading"
      data-testid="featured-section"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="animate-editorial flex flex-col justify-between gap-4 border-b border-[var(--border-rule)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h2
            id="featured-heading"
            className="font-display-editorial text-3xl text-[var(--text-primary)] sm:text-4xl"
          >
            {t('title')}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
            {t('subtitle')}
          </p>
        </div>

        <Link
          href="/listings/"
          className="smooth-interactive inline-flex min-h-[46px] shrink-0 items-center gap-2 self-start rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] sm:self-auto"
        >
          <span>{t('viewAll')}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <div className="animate-editorial-delay-1 mt-8 space-y-6">
        {lead ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ListingCard listing={lead} variant="lead" />
            </div>

            {companions.length > 0 ? (
              <div className="flex flex-col gap-6 lg:col-span-5">
                {companions.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} variant="compact" />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {trailing.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {trailing.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
