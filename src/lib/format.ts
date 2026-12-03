import type { AppLocale } from '@/i18n/routing';

export const DEFAULT_SITE_URL = 'https://al-safh-realty.pages.dev';
export const DEFAULT_WHATSAPP_NUMBER = '962700000000';

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return DEFAULT_SITE_URL;
  return configured.replace(/\/+$/, '');
}

export function getWhatsAppNumber(): string {
  const configured = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const digits = (configured || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  return digits || DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
}

export function formatJod(
  amount: number,
  locale: AppLocale,
  options?: { decimals?: number },
): string {
  const decimals = options?.decimals ?? 0;
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    style: 'currency',
    currency: 'JOD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    numberingSystem: 'latn',
  }).format(amount);
}

export function formatNumber(amount: number, locale: AppLocale, decimals = 0): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    numberingSystem: 'latn',
  }).format(amount);
}
