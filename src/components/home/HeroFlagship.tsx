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

  const leadPicture = (
    <picture>
      <source media="(max-width: 1023px)" srcSet={leadSlide.mobileImageSrc} />
      <img {...leadRest} src={desktopSrc} srcSet={desktopSet} alt={leadAlt} />
    </picture>
  );

  return (
    <section
      aria-label={t('heroTitle')}
      className="relative isolate flex w-full scroll-mt-24 flex-col overflow-x-clip bg-[#F6F7F5] pt-[4.5rem] pb-6 text-[var(--text-primary)] sm:pt-20 lg:min-h-[calc(100svh-2.25rem)] lg:justify-between lg:bg-transparent lg:pt-24 lg:pb-5"
    >
      <div className="mx-auto w-full max-w-7xl px-4 pb-3 sm:px-6 lg:px-8 lg:pb-0">
        <div className="max-w-xl lg:max-w-2xl lg:pt-1">
          <h1 className="font-display-editorial text-[2.1rem] leading-[1.06] text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.04]">
            {t('heroTitle')}
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#171A1D]/90 sm:mt-2.5 sm:text-base lg:text-[17px]">
            {t('heroSubtitle')}
          </p>
        </div>
      </div>

      <HeroSwitcherIsland slides={serializedSlides} locale={locale} leadPicture={leadPicture}>
        <HeroSearch />

        <ul
          data-testid="hero-telemetry-line"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#171A1D]/12 pt-2.5 text-xs font-medium text-[#2C343A] lg:px-1"
        >
          <li className="inline-flex items-center gap-1.5">
            <span dir="ltr" className="font-mono font-semibold text-[var(--text-primary)]">
              {formatNumber(totalCount, locale)}
            </span>
            <span>{t('metrics.curatedShort')}</span>
          </li>
          <li aria-hidden="true" className="text-[#171A1D]/30">
            ·
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span dir="ltr" className="font-mono font-semibold text-[var(--text-primary)]">
              {formatNumber(corridorsCount, locale)}
            </span>
            <span>{t('metrics.corridorsShort')}</span>
          </li>
          <li aria-hidden="true" className="text-[#171A1D]/30">
            ·
          </li>
          <li>{t('metrics.currencyShort')}</li>
          <li aria-hidden="true" className="text-[#171A1D]/30">
            ·
          </li>
          <li className="font-semibold text-[var(--accent-primary)]">{t('metrics.mapShort')}</li>
        </ul>
      </HeroSwitcherIsland>
    </section>
  );
}
