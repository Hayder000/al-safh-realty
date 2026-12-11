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

const HERO_LIGHT_SCRIM =
  'linear-gradient(180deg, rgba(246, 247, 245, 0.86) 0%, rgba(246, 247, 245, 0.44) 22%, rgba(246, 247, 245, 0.0) 39%, rgba(246, 247, 245, 0.0) 69%, rgba(246, 247, 245, 0.66) 87%, rgba(246, 247, 245, 0.97) 100%)';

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
      className="relative isolate flex min-h-[calc(100svh-2.25rem)] w-full scroll-mt-24 flex-col justify-between overflow-x-clip bg-[#E2E8EB] pt-20 pb-4 text-[var(--text-primary)] sm:pt-24 lg:pt-24 lg:pb-5"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <picture>
          <source media="(max-width: 767px)" srcSet={leadSlide.mobileImageSrc} />
          <img {...leadRest} src={desktopSrc} srcSet={desktopSet} alt={leadAlt} />
        </picture>

        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: HERO_LIGHT_SCRIM }}
        />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl pt-2 sm:pt-4 lg:max-w-2xl lg:pt-5">
          <h1 className="font-display-editorial text-4xl text-[var(--text-primary)] sm:text-5xl lg:text-[4rem]">
            {t('heroTitle')}
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-[#343C43] sm:text-lg">
            {t('heroSubtitle')}
          </p>
        </div>

        <div aria-hidden="true" className="min-h-[10svh] sm:min-h-[16svh] lg:min-h-[20svh]" />

        <div className="w-full space-y-2.5">
          <HeroSwitcherIsland slides={serializedSlides} locale={locale} />

          <HeroSearch />

          <ul
            data-testid="hero-telemetry-line"
            aria-label={t('metrics.curatedCount')}
            className="grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-[#171A1D]/12 pt-3 text-xs text-[#3C444B] sm:flex sm:flex-wrap sm:items-center sm:justify-between"
          >
            <li className="font-medium">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {formatNumber(totalCount, locale)}
              </span>{' '}
              {t('metrics.curatedShort')}
            </li>
            <li className="font-medium">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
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
