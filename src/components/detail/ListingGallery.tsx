'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { AppLocale } from '@/i18n/routing';
import { getLocalizedText, type ListingImage } from '@/lib/listings/types';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';

interface ListingGalleryProps {
  images: ListingImage[];
  title: string;
}

export function ListingGallery({ images, title }: ListingGalleryProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('detail');
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = images.length;
  const current = images[activeIndex] ?? images[0];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        if (locale === 'ar') goNext();
        else goPrev();
      } else if (event.key === 'ArrowRight') {
        if (locale === 'ar') goPrev();
        else goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, lightboxOpen, locale]);

  if (!current) return null;

  return (
    <div>
      {/* Mobile swipe gallery (scroll-snap) */}
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:hidden">
        {images.map((image, idx) => (
          <button
            key={`${image.src}-${idx}`}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              setLightboxOpen(true);
            }}
            aria-label={t('openGallery')}
            className="relative aspect-[16/10] w-[88%] shrink-0 snap-center overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-muted)]"
          >
            <Image
              src={image.src}
              alt={getLocalizedText(image.alt, locale)}
              width={840}
              height={473}
              priority={idx === 0}
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'low'}
              decoding={idx === 0 ? 'sync' : 'async'}
              className="h-full w-full object-cover"
            />
            <span className="absolute end-2.5 bottom-2.5 rounded-full bg-[#171a1d]/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
              <bdi dir="ltr">{t('galleryCount', { current: idx + 1, total })}</bdi>
            </span>
          </button>
        ))}
      </div>

      {/* Desktop gallery stage + thumbnails */}
      <div className="hidden md:grid md:grid-cols-12 md:gap-3">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-muted)] md:col-span-9">
          <Image
            key={current.src}
            src={current.src}
            alt={getLocalizedText(current.alt, locale)}
            width={840}
            height={473}
            priority
            fetchPriority="high"
            className={cn('h-full w-full object-cover', activeIndex > 0 && 'animate-soft-fade')}
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={t('openGallery')}
            className="smooth-interactive absolute end-3 bottom-3 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)]/92 px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-sm hover:bg-[var(--bg-surface)]"
          >
            <Expand className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">
              <bdi dir="ltr">{t('galleryCount', { current: activeIndex + 1, total })}</bdi>
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3 md:col-span-3">
          {images.map((image, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${image.src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`${title} (${idx + 1}/${total})`}
                aria-pressed={active}
                className={cn(
                  'smooth-interactive relative aspect-[16/10] w-full overflow-hidden rounded-[6px] border bg-[var(--bg-muted)]',
                  active
                    ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25'
                    : 'border-[var(--border-rule)] opacity-80 hover:opacity-100',
                )}
              >
                <Image
                  src={image.src}
                  alt={getLocalizedText(image.alt, locale)}
                  width={640}
                  height={360}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-5xl p-3 sm:p-4">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-rule)] pb-3">
            <div>
              <DialogTitle className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                {title}
              </DialogTitle>
              <DialogDescription className="text-xs text-[var(--text-secondary)] tabular-nums">
                <bdi dir="ltr">{t('galleryCount', { current: activeIndex + 1, total })}</bdi>
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                aria-label={t('closeGallery')}
                className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </DialogClose>
          </div>

          <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[var(--bg-muted)]">
            <Image
              key={`lb-${current.src}`}
              src={current.src}
              alt={getLocalizedText(current.alt, locale)}
              width={1280}
              height={720}
              className="animate-soft-fade h-full w-full object-cover"
            />
          </div>

          {total > 1 ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label={t('previousImage')}
                className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
              </button>

              <p className="text-center text-xs text-[var(--text-secondary)]">
                {getLocalizedText(current.alt, locale)}
              </p>

              <button
                type="button"
                onClick={goNext}
                aria-label={t('nextImage')}
                className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
