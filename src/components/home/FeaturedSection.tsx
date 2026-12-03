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

  return (
    <section
      aria-labelledby="featured-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="animate-editorial flex flex-col justify-between gap-4 border-b border-[var(--border-rule)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h2
            id="featured-heading"
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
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

      <div className="animate-editorial-delay-1 mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </section>
  );
}
