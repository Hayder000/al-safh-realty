import { getImageProps } from 'next/image';
import { getTranslations } from 'next-intl/server';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import type { AppLocale } from '@/i18n/routing';
import { formatNumber } from '@/lib/format';
import { getLocalizedText, type Listing } from '@/lib/listings/types';
import { HeroSearch } from './HeroSearch';
import { HeroSwitcherIsland, type HeroSlideItem } from './HeroSwitcherIsland';

export interface HeroShowcaseSlide {
  listing: Listing;
  imageSrc: string;
  mobileImageSrc: string;
  alt: string;
}

interface HeroFlagshipProps {
  slides: HeroShowcaseSlide[];
  totalCount: number;
  corridorsCount: number;
  locale: AppLocale;
}

export async function HeroFlagship({
  slides,
  totalCount,
  corridorsCount,
  locale,
}: HeroFlagshipProps) {
  const t = await getTranslations({ locale, namespace: 'home' });

  const leadSlide = slides[0];
  if (!leadSlide) return null;

  const {
    props: { srcSet: desktopSet, src: desktopSrc, alt: leadAlt, ...leadRest },
  } = getImageProps({
    src: leadSlide.imageSrc,
    alt: leadSlide.alt,
    fill: true,
    sizes: '100vw',
    fetchPriority: 'high',
    decoding: 'sync',
    loading: 'eager',
    className: 'object-cover object-center',
  });

  const serializedSlides: HeroSlideItem[] = slides.map((slide) => ({
    id: slide.listing.id,
    slug: slide.listing.slug,
    refCode: slide.listing.refCode,
    neighborhoodName: getLocalizedText(NEIGHBORHOOD_MAP[slide.listing.neighborhood].name, locale),
    title: getLocalizedText(slide.listing.title, locale),
    priceJod: slide.listing.priceJod,
    areaSqm: slide.listing.areaSqm,
    imageSrc: slide.imageSrc,
    mobileImageSrc: slide.mobileImageSrc,
    alt: slide.alt,
  }));

  return (
    <section
      aria-label={t('heroTitle')}
      className="relative isolate flex min-h-[88svh] w-full scroll-mt-24 flex-col justify-between overflow-x-clip bg-[#14181B] pt-24 pb-6 text-white sm:pt-28 lg:min-h-[92svh] lg:pb-8"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <picture>
          <source media="(max-width: 767px)" srcSet={leadSlide.mobileImageSrc} />
          <img {...leadRest} src={desktopSrc} srcSet={desktopSet} alt={leadAlt} />
        </picture>

        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 20, 22, 0.74) 0%, rgba(16, 20, 22, 0.48) 38%, rgba(16, 20, 22, 0.70) 68%, rgba(16, 20, 22, 0.90) 100%)',
          }}
        />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-7 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-6 pt-2 lg:grid-cols-12 lg:gap-10 lg:pt-8">
          <div className="lg:col-span-7">
            <h1 className="font-display-editorial text-4xl text-white sm:text-5xl lg:text-[3.75rem]">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t('heroSubtitle')}
            </p>
          </div>

          <HeroSwitcherIsland slides={serializedSlides} locale={locale} />
        </div>

        <div className="w-full space-y-4">
          <HeroSearch />

          <ul
            data-testid="hero-telemetry-line"
            aria-label={t('metrics.curatedCount')}
            className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-white/15 pt-3.5 text-xs text-white/85 sm:flex sm:flex-wrap sm:items-center sm:justify-between"
          >
            <li className="font-medium">
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatNumber(totalCount, locale)}
              </span>{' '}
              {t('metrics.curatedShort')}
            </li>
            <li className="font-medium">
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatNumber(corridorsCount, locale)}
              </span>{' '}
              {t('metrics.corridorsShort')}
            </li>
            <li className="font-medium">{t('metrics.currencyShort')} (JOD)</li>
            <li className="font-medium">{t('metrics.mapShort')} (MapLibre GL)</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
