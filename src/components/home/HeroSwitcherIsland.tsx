'use client';

import { useState } from 'react';
import { getImageProps } from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { formatJod, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface HeroSlideItem {
  id: string;
  slug: string;
  refCode: string;
  neighborhoodName: string;
  title: string;
  priceJod: number;
  areaSqm: number;
  imageSrc: string;
  mobileImageSrc: string;
  alt: string;
}

interface HeroSwitcherIslandProps {
  slides: HeroSlideItem[];
  locale: AppLocale;
}

function SlideOverlayImage({ slide, visible }: { slide: HeroSlideItem; visible: boolean }) {
  const {
    props: { srcSet: desktopSet, src: desktopSrc, alt, ...rest },
  } = getImageProps({
    src: slide.imageSrc,
    alt: slide.alt,
    fill: true,
    sizes: '100vw',
    decoding: 'async',
    className: cn(
      'object-cover object-center transition-opacity duration-700 ease-out',
      visible ? 'opacity-100' : 'opacity-0',
    ),
  });

  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={slide.mobileImageSrc} />
      <img {...rest} src={desktopSrc} srcSet={desktopSet} alt={alt} />
    </picture>
  );
}

export function HeroSwitcherIsland({ slides, locale }: HeroSwitcherIslandProps) {
  const t = useTranslations('home');
  const tProp = useTranslations('property');
  const [activeIndex, setActiveIndex] = useState(0);
  const [mountedIndices, setMountedIndices] = useState<number[]>([]);

  const ensureMounted = (index: number) => {
    if (index === 0) return;
    setMountedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const selectSlide = (index: number) => {
    ensureMounted(index);
    setActiveIndex(index);
  };

  const activeSlide = slides[activeIndex] ?? slides[0];
  if (!activeSlide) return null;

  return (
    <>
      {mountedIndices.length > 0 ? (
        <div className="pointer-events-none absolute inset-0 -z-10">
          {slides.slice(1).map((slide, offsetIdx) => {
            const slideIndex = offsetIdx + 1;
            if (!mountedIndices.includes(slideIndex)) return null;
            return (
              <SlideOverlayImage
                key={slide.id}
                slide={slide}
                visible={activeIndex === slideIndex}
              />
            );
          })}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16, 20, 22, 0.74) 0%, rgba(16, 20, 22, 0.48) 38%, rgba(16, 20, 22, 0.70) 68%, rgba(16, 20, 22, 0.90) 100%)',
            }}
          />
        </div>
      ) : null}

      <div data-testid="hero-showcase-switcher" className="lg:col-span-5">
        <div className="rounded-[8px] border border-white/20 bg-[#14181B]/78 p-4 shadow-md">
          <div className="flex items-center justify-between gap-3 text-xs">
            <bdi dir="ltr" className="font-mono font-medium text-[#5EEAD4]">
              {activeSlide.refCode}
            </bdi>
            <span data-testid="hero-active-neighborhood" className="font-medium text-white/85">
              {activeSlide.neighborhoodName}
            </span>
          </div>

          <p
            data-testid="hero-active-title"
            className="mt-2 line-clamp-2 text-base leading-snug font-semibold text-white"
          >
            {activeSlide.title}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3">
            <div>
              <span
                data-testid="hero-active-price"
                className="block text-lg font-bold text-white tabular-nums"
              >
                {formatJod(activeSlide.priceJod, locale)}
              </span>
              <span
                data-testid="hero-active-area"
                className="font-mono text-xs text-white/80 tabular-nums"
              >
                {formatNumber(activeSlide.areaSqm, locale)} {tProp('sqmUnit')}
              </span>
            </div>

            <Link
              href={`/listings/${activeSlide.slug}/`}
              data-testid="hero-active-dossier-link"
              className="smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#5EEAD4] hover:bg-white/20 focus-visible:outline-white"
            >
              <span>{t('heroSlides.openDossier')}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          role="group"
          aria-label={t('heroSlides.switcherLabel')}
          className="mt-2.5 grid grid-cols-3 gap-2"
        >
          {slides.map((slide, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                data-testid={`hero-slide-tab-0${index + 1}`}
                onClick={() => selectSlide(index)}
                onMouseEnter={() => ensureMounted(index)}
                onFocus={() => ensureMounted(index)}
                aria-pressed={selected}
                className={cn(
                  'smooth-interactive flex min-h-[50px] flex-col items-start justify-center rounded-[6px] border px-3 py-2 text-start focus-visible:outline-white',
                  selected
                    ? 'border-[#5EEAD4] bg-[#14181B]/92 text-white'
                    : 'border-white/25 bg-[#14181B]/60 text-white/85 hover:border-white/50 hover:bg-[#14181B]/80 hover:text-white',
                )}
              >
                <span
                  dir="ltr"
                  className={cn(
                    'font-mono text-[11px] font-medium',
                    selected ? 'text-[#5EEAD4]' : 'text-white/75',
                  )}
                >
                  0{index + 1}
                </span>
                <span className="mt-0.5 w-full truncate text-xs font-semibold">
                  {slide.neighborhoodName}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
