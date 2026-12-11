'use client';

import Image from 'next/image';
import { Bath, BedDouble, Bookmark, Compass, Maximize2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import { formatJod, formatNumber } from '@/lib/format';
import { getLocalizedText, type Listing } from '@/lib/listings/types';
import { useSavedListings } from '@/lib/storage/saved-listings';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ListingCardProps {
  listing: Listing;
  priority?: boolean;
  headingLevel?: 'h2' | 'h3';
  variant?: 'default' | 'lead' | 'compact';
  isHighlighted?: boolean;
  onHoverChange?: (listingId: string | null) => void;
  onLocate?: (listing: Listing) => void;
}

export function ListingCard({
  listing,
  priority = false,
  headingLevel = 'h3',
  variant = 'default',
  isHighlighted = false,
  onHoverChange,
  onLocate,
}: ListingCardProps) {
  const Heading = headingLevel;
  const locale = useLocale() as AppLocale;
  const t = useTranslations('property');
  const { isSaved, toggleSaved } = useSavedListings();
  const saved = isSaved(listing.id);

  const neighborhood = NEIGHBORHOOD_MAP[listing.neighborhood];
  const cover = listing.images[0];
  const title = getLocalizedText(listing.title, locale);
  const priceText = formatJod(listing.priceJod, locale);
  const pricePerSqm =
    listing.purpose === 'sale' && listing.areaSqm > 0
      ? Math.round(listing.priceJod / listing.areaSqm)
      : null;

  const floorLabel =
    listing.floor === null
      ? null
      : listing.floor === 0
        ? t('groundFloor')
        : t('floorNumber', { floor: listing.floor });

  const isLead = variant === 'lead';
  const isCompact = variant === 'compact';

  return (
    <article
      data-testid={`listing-card-${listing.id}`}
      onMouseEnter={() => onHoverChange?.(listing.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      onFocusCapture={() => onHoverChange?.(listing.id)}
      onBlurCapture={() => onHoverChange?.(null)}
      className={cn(
        'card-hover-frame group flex flex-col overflow-hidden rounded-[8px] border bg-[var(--bg-surface)]',
        isLead && 'h-full lg:grid lg:grid-cols-12 lg:items-stretch',
        isCompact && 'sm:grid sm:grid-cols-12 sm:items-stretch',
        isHighlighted
          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20'
          : 'border-[var(--border-rule)]',
      )}
    >
      <div
        className={cn(
          'relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-muted)]',
          isLead && 'lg:col-span-7 lg:aspect-auto lg:min-h-[340px]',
          isCompact && 'sm:col-span-5 sm:aspect-auto sm:min-h-[190px]',
        )}
      >
        {cover ? (
          <Link href={`/listings/${listing.slug}/`} className="block h-full w-full">
            <Image
              src={cover.src}
              alt={getLocalizedText(cover.alt, locale)}
              width={1280}
              height={720}
              priority={priority}
              className="card-hover-media h-full w-full object-cover"
            />
          </Link>
        ) : null}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={listing.purpose === 'sale' ? 'solid' : 'neutral'}
              className={
                listing.purpose === 'rent'
                  ? 'border-transparent bg-[var(--accent-rent)] text-white'
                  : undefined
              }
            >
              {t(`purposes.${listing.purpose}`)}
            </Badge>
            {!isCompact ? (
              <Badge
                variant="neutral"
                className="bg-[var(--bg-surface)]/95 text-[var(--text-primary)]"
              >
                {t(`types.${listing.type}`)}
              </Badge>
            ) : null}
            {listing.featured && !isCompact ? (
              <Badge variant="accent" className="bg-[var(--accent-soft)]/95">
                {t('featuredBadge')}
              </Badge>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => toggleSaved(listing.id)}
            aria-pressed={saved}
            aria-label={saved ? t('saved') : t('save')}
            className={cn(
              'smooth-interactive pointer-events-auto inline-flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-full border bg-[var(--bg-surface)]/92 shadow-sm',
              saved
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-[var(--border-rule)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]',
            )}
          >
            <Bookmark
              className={cn(
                'smooth-interactive h-4 w-4',
                saved ? 'scale-110 fill-current' : 'scale-100',
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'flex flex-1 flex-col',
          isLead ? 'p-4 sm:p-6 lg:col-span-5' : isCompact ? 'p-4 sm:col-span-7' : 'p-4 sm:p-5',
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">
            {getLocalizedText(neighborhood.name, locale)}
            {isCompact ? ` / ${t(`types.${listing.type}`)}` : null}
          </span>
          <span className="font-mono text-[11px] tracking-tight text-[var(--text-secondary)]">
            {listing.refCode}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
          <p
            className={cn(
              'font-bold tracking-tight text-[var(--text-primary)] tabular-nums',
              isLead ? 'text-2xl' : 'text-xl',
            )}
          >
            {priceText}
            {listing.purpose === 'rent' ? (
              <span className="ms-1.5 text-xs font-medium text-[var(--text-secondary)]">
                {t('perMonth')}
              </span>
            ) : null}
          </p>
          {pricePerSqm !== null ? (
            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              {formatNumber(pricePerSqm, locale)} {t('perSqm')}
            </span>
          ) : null}
        </div>

        <Heading
          className={cn(
            'mt-2 line-clamp-2 leading-snug font-semibold text-[var(--text-primary)]',
            isLead ? 'text-lg sm:text-xl' : 'text-base',
          )}
        >
          <Link
            href={`/listings/${listing.slug}/`}
            className="smooth-interactive inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)] focus-visible:underline"
          >
            {title}
          </Link>
        </Heading>

        <p
          className={cn(
            'mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]',
            isLead ? 'line-clamp-3' : isCompact ? 'line-clamp-1' : 'line-clamp-2',
          )}
        >
          {getLocalizedText(listing.summary, locale)}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-rule)] pt-3 text-xs font-medium text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] tabular-nums">
              <Maximize2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              {formatNumber(listing.areaSqm, locale)} {t('sqmUnit')}
            </span>

            {listing.bedrooms > 0 ? (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <BedDouble
                  className="h-3.5 w-3.5 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                {t('bedsShort', { count: listing.bedrooms })}
              </span>
            ) : null}

            {listing.bathrooms > 0 ? (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Bath className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                {t('bathsShort', { count: listing.bathrooms })}
              </span>
            ) : null}

            {floorLabel ? <span>{floorLabel}</span> : null}

            {listing.furnished !== null ? (
              <span>{listing.furnished ? t('furnished.yes') : t('furnished.no')}</span>
            ) : null}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href={`/listings/${listing.slug}/`}
              className="smooth-interactive inline-flex min-h-[44px] items-center rounded-[6px] px-2.5 text-sm font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
            >
              {t('viewDetails')}
            </Link>

            {onLocate ? (
              <button
                type="button"
                onClick={() => onLocate(listing)}
                className="smooth-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-[var(--border-rule)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('locateOnMap')}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
