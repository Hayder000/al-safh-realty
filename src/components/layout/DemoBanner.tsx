import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';

export function DemoBanner() {
  const t = useTranslations('demo');

  return (
    <div
      role="status"
      aria-label={t('badge')}
      className="border-b border-[var(--demo-border)] bg-[var(--demo-bg)] px-4 py-1.5 text-[11px] text-[var(--demo-ink)] sm:text-xs"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center sm:justify-start sm:text-start">
        <Badge variant="demo" className="shrink-0 font-semibold">
          {t('badge')}
        </Badge>
        <span className="leading-snug">{t('banner')}</span>
      </div>
    </div>
  );
}
