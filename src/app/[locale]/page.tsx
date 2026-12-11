import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { getSiteUrl } from '@/lib/format';
import {
  getAllListings,
  getFeaturedListings,
  getListingById,
  getNeighborhoodSummaries,
} from '@/lib/listings/repository';
import { buildLocalizedAlternates } from '@/lib/seo';
import { HeroFlagship, type HeroShowcaseSlide } from '@/components/home/HeroFlagship';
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

  const allListings = getAllListings();
  const featured = getFeaturedListings(6);
  const neighborhoods = getNeighborhoodSummaries();

  const slide1 = getListingById('lst-01') ?? featured[0] ?? allListings[0];
  const slide2 = getListingById('lst-08') ?? featured[1] ?? allListings[1];
  const slide3 = getListingById('lst-18') ?? featured[2] ?? allListings[2];

  const heroSlides: HeroShowcaseSlide[] = [
    slide1
      ? {
          listing: slide1,
          imageSrc: '/images/hero/hero-01.webp',
          mobileImageSrc: '/images/hero/hero-01-sm.webp',
          alt: t('heroSlides.slide1Alt'),
        }
      : null,
    slide2
      ? {
          listing: slide2,
          imageSrc: '/images/hero/hero-02.webp',
          mobileImageSrc: '/images/hero/hero-02-sm.webp',
          alt: t('heroSlides.slide2Alt'),
        }
      : null,
    slide3
      ? {
          listing: slide3,
          imageSrc: '/images/hero/hero-03.webp',
          mobileImageSrc: '/images/hero/hero-03-sm.webp',
          alt: t('heroSlides.slide3Alt'),
        }
      : null,
  ].filter((item): item is HeroShowcaseSlide => item !== null);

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
      <link
        rel="preload"
        as="image"
        href="/images/hero/hero-01-sm.webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero/hero-01.webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(agentJsonLd) }}
      />

      <HeroFlagship
        slides={heroSlides}
        totalCount={allListings.length}
        corridorsCount={neighborhoods.length}
        locale={resolved}
      />

      <FeaturedSection listings={featured} locale={resolved} />

      <NeighborhoodGrid neighborhoods={neighborhoods} locale={resolved} />

      <section
        aria-labelledby="advisory-heading"
        data-testid="advisory-footnote-section"
        className="scroll-mt-24 border-t border-[var(--border-rule)] bg-[var(--bg-canvas)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2
                id="advisory-heading"
                className="font-display-editorial text-3xl text-[var(--text-primary)] sm:text-4xl"
              >
                {t('advisory.title')}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {t('advisory.subtitle')}
              </p>
            </div>

            <ol className="divide-y divide-[var(--border-rule)] border-t border-b border-[var(--border-rule)] lg:col-span-7">
              <li className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                <span className="font-mono text-xs font-medium text-[var(--accent-primary)] sm:col-span-1">
                  01
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)] sm:col-span-4">
                  {t('advisory.point1Title')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-7">
                  {t('advisory.point1Body')}
                </p>
              </li>
              <li className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                <span className="font-mono text-xs font-medium text-[var(--accent-primary)] sm:col-span-1">
                  02
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)] sm:col-span-4">
                  {t('advisory.point2Title')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-7">
                  {t('advisory.point2Body')}
                </p>
              </li>
              <li className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                <span className="font-mono text-xs font-medium text-[var(--accent-primary)] sm:col-span-1">
                  03
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)] sm:col-span-4">
                  {t('advisory.point3Title')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-7">
                  {t('advisory.point3Body')}
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
