'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown, Clock, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { buildWhatsAppUrl, formatJod, getSiteUrl } from '@/lib/format';
import { getListingBySlug } from '@/lib/listings/repository';
import { getLocalizedText } from '@/lib/listings/types';
import { useClientQueryParam } from '@/lib/use-query-param';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function ContactWorkspace() {
  const locale = useLocale() as AppLocale;
  const [listingSlug, setListingSlug] = useClientQueryParam('listing');

  const t = useTranslations('contact');
  const tBrand = useTranslations('brand');
  const tDetail = useTranslations('detail');

  const attachedListing = listingSlug ? getListingBySlug(listingSlug) : undefined;

  const canonicalUrl = attachedListing
    ? `${getSiteUrl()}/${locale}/listings/${attachedListing.slug}/`
    : '';

  const prefilledWhatsappText = attachedListing
    ? tDetail('whatsappTemplate', {
        title: getLocalizedText(attachedListing.title, locale),
        ref: attachedListing.refCode,
        price: formatJod(attachedListing.priceJod, locale),
        url: canonicalUrl,
      })
    : t('whatsappGenericTemplate');

  const prefilledFormMessage = attachedListing
    ? t('messagePrefilled', {
        title: getLocalizedText(attachedListing.title, locale),
        ref: attachedListing.refCode,
        url: canonicalUrl,
      })
    : '';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<'viewing' | 'valuation' | 'corporate'>('viewing');
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const effectiveMessage = customMessage ?? prefilledFormMessage;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2 || phone.trim().length < 7 || effectiveMessage.trim().length < 5) {
      setError(true);
      return;
    }
    setError(false);
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="animate-hero-glide max-w-2xl border-b border-[var(--border-rule)] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {t('title')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t('subtitle')}
        </p>
      </div>

      {attachedListing ? (
        <div
          data-testid="contact-prefilled-banner"
          className="animate-editorial-delay-1 mt-6 flex flex-col justify-between gap-3 rounded-[8px] border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] p-4 sm:flex-row sm:items-center"
        >
          <div className="min-w-0">
            <Badge variant="solid">{t('prefilledBadge')}</Badge>
            <p className="mt-1.5 font-semibold text-[var(--text-primary)]">
              <Link
                href={`/listings/${attachedListing.slug}/`}
                className="inline-flex min-h-[44px] items-center hover:underline"
              >
                {getLocalizedText(attachedListing.title, locale)}
              </Link>
            </p>
            <p className="text-xs text-[var(--text-secondary)] tabular-nums">
              {attachedListing.refCode} — {formatJod(attachedListing.priceJod, locale)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setCustomMessage(null);
              setListingSlug(null);
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{t('clearListingRef')}</span>
          </Button>
        </div>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="animate-editorial-delay-1 space-y-6 lg:col-span-5">
          <div className="rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {t('whatsappDirectTitle')}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {t('whatsappDirectSubtitle')}
            </p>

            <div className="mt-4 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {t('whatsappMessagePreview')}
              </p>
              <p
                data-testid="whatsapp-message-preview"
                className="mt-1.5 text-sm leading-relaxed break-words text-[var(--text-primary)]"
              >
                {prefilledWhatsappText}
              </p>
            </div>

            <Button asChild size="lg" className="mt-4 w-full">
              <a
                href={buildWhatsAppUrl(prefilledWhatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-whatsapp-link"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('whatsappButton')}</span>
              </a>
            </Button>
          </div>

          <div className="space-y-4 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t('callDirectly')}
                </h3>
                <a
                  href="tel:+962700000000"
                  className="inline-flex min-h-[44px] items-center text-base font-bold text-[var(--accent-primary)] hover:underline"
                >
                  <bdi dir="ltr">{tBrand('phoneDisplay')}</bdi>
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[var(--border-rule)] pt-4">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t('officeLocationTitle')}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{tBrand('address')}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[var(--border-rule)] pt-4">
              <Clock
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t('officeHoursTitle')}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('officeHours')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="animate-editorial-delay-2 lg:col-span-7">
          <div className="rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{t('formTitle')}</h2>

            <div
              role="note"
              className="mt-3 rounded-[6px] border border-[var(--demo-border)] bg-[var(--demo-bg)] px-3.5 py-2.5 text-xs text-[var(--demo-ink)]"
            >
              {t('formDemoNotice')}
            </div>

            {submitted ? (
              <div
                role="status"
                data-testid="contact-form-success"
                className="animate-editorial mt-6 rounded-[8px] border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] p-6"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="h-5 w-5 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {t('successTitle')}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{t('successBody')}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setPhone('');
                    setCustomMessage(null);
                  }}
                  className="mt-5"
                >
                  {t('sendAnother')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {error ? (
                  <p
                    role="alert"
                    className="rounded-[6px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
                  >
                    {t('validationError')}
                  </p>
                ) : null}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {t('nameLabel')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('namePlaceholder')}
                      className="smooth-interactive min-h-[46px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3.5 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {t('phoneLabel')}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t('phonePlaceholder')}
                      className="smooth-interactive min-h-[46px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3.5 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-purpose"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {t('purposeLabel')}
                  </label>
                  <div className="relative">
                    <select
                      id="contact-purpose"
                      value={purpose}
                      onChange={(e) =>
                        setPurpose(e.target.value as 'viewing' | 'valuation' | 'corporate')
                      }
                      className="smooth-interactive min-h-[46px] w-full appearance-none rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] ps-3.5 pe-10 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
                    >
                      <option value="viewing">{t('purposeOptions.viewing')}</option>
                      <option value="valuation">{t('purposeOptions.valuation')}</option>
                      <option value="corporate">{t('purposeOptions.corporate')}</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {t('messageLabel')}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    enterKeyHint="send"
                    required
                    value={effectiveMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder={t('messagePlaceholder')}
                    className="smooth-interactive w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-3.5 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)]"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  {t('submitButton')}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
