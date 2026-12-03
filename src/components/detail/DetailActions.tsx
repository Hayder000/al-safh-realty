'use client';

import { useState } from 'react';
import { Bookmark, Check, Link2, MessageCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { buildWhatsAppUrl, formatJod, getSiteUrl } from '@/lib/format';
import { getLocalizedText, type Listing } from '@/lib/listings/types';
import { useSavedListings } from '@/lib/storage/saved-listings';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface DetailActionsProps {
  listing: Listing;
}

export function DetailActions({ listing }: DetailActionsProps) {
  const locale = useLocale() as AppLocale;
  const tDetail = useTranslations('detail');
  const tProp = useTranslations('property');
  const { isSaved, toggleSaved } = useSavedListings();
  const [copied, setCopied] = useState(false);

  const saved = isSaved(listing.id);
  const title = getLocalizedText(listing.title, locale);
  const priceText = formatJod(listing.priceJod, locale);
  const canonicalListingUrl = `${getSiteUrl()}/${locale}/listings/${listing.slug}/`;

  const whatsappUrl = buildWhatsAppUrl(
    tDetail('whatsappTemplate', {
      title,
      ref: listing.refCode,
      price: priceText,
      url: canonicalListingUrl,
    }),
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore if clipboard permission denied.
    }
  };

  return (
    <div className="space-y-3">
      <Button asChild size="lg" className="w-full">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="detail-whatsapp-cta"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{tDetail('whatsappCta')}</span>
        </a>
      </Button>

      <Button asChild variant="outline" size="lg" className="w-full">
        <Link href={`/contact/?listing=${listing.slug}`}>{tDetail('contactPageCta')}</Link>
      </Button>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <Button
          type="button"
          variant={saved ? 'subtle' : 'outline'}
          onClick={() => toggleSaved(listing.id)}
          aria-pressed={saved}
          data-testid="detail-save-button"
          className={cn(saved && 'border border-[var(--accent-primary)]/30')}
        >
          <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} aria-hidden="true" />
          <span>{saved ? tProp('saved') : tProp('save')}</span>
        </Button>

        <Button type="button" variant="outline" onClick={handleCopyLink}>
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{tDetail('copied')}</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>{tDetail('copyLink')}</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
