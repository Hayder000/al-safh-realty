import type { Metadata } from 'next';
import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { formatJod, formatNumber, getSiteUrl } from '@/lib/format';
import {
  getAllListings,
  getFeaturedListings,
  getNeighborhoodSummaries,
} from '@/lib/listings/repository';
import { getLocalizedText } from '@/lib/listings/types';
import { buildLocalizedAlternates } from '@/lib/seo';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import { HeroSearch } from '@/components/home/HeroSearch';
import { FeaturedSection } from '@/components/home/FeaturedSection';
import { NeighborhoodGrid } from '@/components/home/NeighborhoodGrid';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: 'meta' });

  return {
    title: t('homeTitle'),
    description: t('homeDescription'),
    alternates: buildLocalizedAlternates(resolved, '/'),
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  const t = await getTranslations({ locale: resolved, namespace: 'home' });
  const tProp = await getTranslations({ locale: resolved, namespace: 'property' });

  const allListings = getAllListings();
  const featured = getFeaturedListings(6);
  const neighborhoods = getNeighborhoodSummaries();

  const heroLead = featured[0] ?? allListings[0];
  const heroSecondary = featured.slice(1, 3);
  const tBrand = await getTranslations({ locale: resolved, namespace: 'brand' });
  const baseUrl = getSiteUrl();
  const agentJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: tBrand('name'),
    url: `${baseUrl}/${resolved}/`,
    telephone: '+962-70-000-0000',
    address: {
      '@type': 'PostalAddress',
      streetAddress: tBrand('address'),
      addressLocality: 'Amman',
      addressCountry: 'JO',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(agentJsonLd) }}
      />
      <section className="border-b border-[var(--border-rule)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <dl
            data-testid="landing-metrics-bar"
            className="animate-hero-glide mb-8 grid grid-cols-2 gap-4 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-xs sm:mb-10 sm:grid-cols-4 sm:gap-6 sm:px-6 sm:py-4"
          >
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">{t('metrics.curatedCount')}</dt>
              <dd className="mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {formatNumber(allListings.length, resolved)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">
                {t('metrics.corridorsCount')}
              </dt>
              <dd className="mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {formatNumber(neighborhoods.length, resolved)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">{t('metrics.currencyLabel')}</dt>
              <dd className="mt-1 text-xl font-bold text-[var(--accent-primary)]">JOD</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">{t('metrics.mapLabel')}</dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--text-primary)]">MapLibre GL</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1 className="animate-hero-glide text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.18]">
                {t('heroTitle')}
              </h1>
              <p className="animate-hero-glide mt-4 max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
                {t('heroSubtitle')}
              </p>

              <div className="mt-7">
                <HeroSearch />
              </div>
            </div>

            {heroLead ? (
              <div className="animate-editorial-delay-1 flex flex-col gap-3 lg:col-span-5">
                <Link
                  href={`/listings/${heroLead.slug}/`}
                  className="card-hover-frame group relative block overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-muted)]">
                    {heroLead.images[0] ? (
                      <Image
                        src={heroLead.images[0].src}
                        alt={getLocalizedText(heroLead.images[0].alt, resolved)}
                        width={960}
                        height={540}
                        priority
                        fetchPriority="high"
                        className="card-hover-media h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border-rule)] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {getLocalizedText(heroLead.title, resolved)}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {getLocalizedText(NEIGHBORHOOD_MAP[heroLead.neighborhood].name, resolved)}
                      </p>
                    </div>
                    <div className="shrink-0 text-end">
                      <p className="text-sm font-bold text-[var(--accent-primary)] tabular-nums">
                        {formatJod(heroLead.priceJod, resolved)}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                        {formatNumber(heroLead.areaSqm, resolved)} {tProp('sqmUnit')}
                      </p>
                    </div>
                  </div>
                </Link>

                <div className="grid grid-cols-2 gap-3">
                  {heroSecondary.map((item) => (
                    <Link
                      key={item.id}
                      href={`/listings/${item.slug}/`}
                      className="card-hover-frame group overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)]"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-muted)]">
                        {item.images[0] ? (
                          <Image
                            src={item.images[0].src}
                            alt={getLocalizedText(item.images[0].alt, resolved)}
                            width={1280}
                            height={720}
                            priority
                            className="card-hover-media h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="border-t border-[var(--border-rule)] p-3">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {getLocalizedText(NEIGHBORHOOD_MAP[item.neighborhood].name, resolved)}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-[var(--text-secondary)] tabular-nums">
                          {formatJod(item.priceJod, resolved)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="advisory-heading"
        data-testid="advisory-metrics-section"
        className="border-b border-[var(--border-rule)] bg-[var(--bg-surface)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="animate-editorial max-w-2xl">
            <h2
              id="advisory-heading"
              className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {t('advisory.title')}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
              {t('advisory.subtitle')}
            </p>
          </div>

          <div className="animate-editorial-delay-1 mt-7 grid grid-cols-1 divide-y divide-[var(--border-rule)] rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
            <div className="p-6">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('advisory.point1Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t('advisory.point1Body')}
              </p>
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('advisory.point2Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t('advisory.point2Body')}
              </p>
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('advisory.point3Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t('advisory.point3Body')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <FeaturedSection listings={featured} locale={resolved} />

      <NeighborhoodGrid neighborhoods={neighborhoods} locale={resolved} />
    </>
  );
}
