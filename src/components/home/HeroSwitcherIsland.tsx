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

const OVERLAY_LIGHT_SCRIM =
  'linear-gradient(180deg, rgba(246, 247, 245, 0.86) 0%, rgba(246, 247, 245, 0.44) 22%, rgba(246, 247, 245, 0.0) 39%, rgba(246, 247, 245, 0.0) 69%, rgba(246, 247, 245, 0.66) 87%, rgba(246, 247, 245, 0.97) 100%)';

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
            style={{ background: OVERLAY_LIGHT_SCRIM }}
          />
        </div>
      ) : null}

      <div
        data-testid="hero-showcase-switcher"
        className="glass-dock flex flex-col gap-3 rounded-[10px] border border-[var(--border-rule)] px-3.5 py-3 shadow-[0_14px_34px_-22px_rgba(23,26,29,0.20)] lg:flex-row lg:items-center lg:justify-between lg:gap-4"
      >
        <div
          role="group"
          aria-label={t('heroSlides.switcherLabel')}
          className="grid shrink-0 grid-cols-3 gap-1.5 sm:flex sm:items-center"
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
                  'smooth-interactive inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[6px] border px-3 py-1.5 text-start text-xs font-semibold sm:justify-start',
                  selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-transparent bg-white/60 text-[var(--text-secondary)] hover:border-[var(--border-rule)] hover:bg-white hover:text-[var(--text-primary)]',
                )}
              >
                <span dir="ltr" className="font-mono text-[11px] font-semibold">
                  0{index + 1}
                </span>
                <span className="truncate">{slide.neighborhoodName}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2.5 border-t border-[var(--border-rule)] pt-2.5 sm:flex-row sm:items-center sm:justify-between lg:border-s lg:border-t-0 lg:ps-4 lg:pt-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
              <bdi dir="ltr" className="font-mono font-semibold text-[var(--accent-primary)]">
                {activeSlide.refCode}
              </bdi>
              <span className="text-[var(--border-rule)]" aria-hidden="true">
                /
              </span>
              <span
                data-testid="hero-active-neighborhood"
                className="font-medium text-[var(--text-secondary)]"
              >
                {activeSlide.neighborhoodName}
              </span>
            </div>
            <p
              data-testid="hero-active-title"
              className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base"
            >
              {activeSlide.title}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end sm:gap-4">
            <div className="text-start sm:text-end">
              <span
                data-testid="hero-active-price"
                className="block text-sm font-bold text-[var(--text-primary)] tabular-nums sm:text-base"
              >
                {formatJod(activeSlide.priceJod, locale)}
              </span>
              <span
                data-testid="hero-active-area"
                className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums"
              >
                {formatNumber(activeSlide.areaSqm, locale)} {tProp('sqmUnit')}
              </span>
            </div>

            <Link
              href={`/listings/${activeSlide.slug}/`}
              data-testid="hero-active-dossier-link"
              className="smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <span>{t('heroSlides.openDossier')}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
