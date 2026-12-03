import { Suspense } from 'react';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type AppLocale } from '@/i18n/routing';
import { buildLocalizedAlternates } from '@/lib/seo';
import { ListingsExplorer } from '@/components/listings/ListingsExplorer';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: 'meta' });

  return {
    title: t('listingsTitle'),
    description: t('listingsDescription'),
    alternates: buildLocalizedAlternates(resolved, '/listings'),
  };
}

export default async function ListingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[840px] max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="h-16 w-64 animate-pulse rounded-[6px] bg-[var(--bg-muted)]" />
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="h-96 rounded-[8px] bg-[var(--bg-muted)]" />
              <div className="h-96 rounded-[8px] bg-[var(--bg-muted)]" />
              <div className="h-96 rounded-[8px] bg-[var(--bg-muted)]" />
              <div className="h-96 rounded-[8px] bg-[var(--bg-muted)]" />
            </div>
            <div className="h-[480px] rounded-[8px] bg-[var(--bg-muted)] lg:col-span-5" />
          </div>
        </div>
      }
    >
      <ListingsExplorer />
    </Suspense>
  );
}
