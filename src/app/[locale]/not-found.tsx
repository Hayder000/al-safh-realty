import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function LocaleNotFound() {
  const t = useTranslations('notFound');

  return (
    <section className="animate-hero-glide mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold text-[var(--accent-primary)] tabular-nums">404</p>
      <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        {t('title')}
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)]">{t('description')}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">{t('backHome')}</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/listings">{t('browseListings')}</Link>
        </Button>
      </div>
    </section>
  );
}
