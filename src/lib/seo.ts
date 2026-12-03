import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/format';
import type { AppLocale } from '@/i18n/routing';

export function buildLocalizedAlternates(locale: AppLocale, path: string): Metadata['alternates'] {
  const baseUrl = getSiteUrl();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const suffix =
    normalized === '/' ? '/' : normalized.endsWith('/') ? normalized : `${normalized}/`;

  return {
    canonical: `${baseUrl}/${locale}${suffix}`,
    languages: {
      ar: `${baseUrl}/ar${suffix}`,
      en: `${baseUrl}/en${suffix}`,
      'x-default': `${baseUrl}/ar${suffix}`,
    },
  };
}
