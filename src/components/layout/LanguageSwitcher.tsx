'use client';

import { Suspense } from 'react';
import { Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'default' | 'transparent';
}

function LanguageSwitcherInner({ className, variant = 'default' }: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const targetLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('nav');

  const query = searchParams.toString();
  const basePath = pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  const href = query ? `${basePath}?${query}` : basePath;
  const isTransparent = variant === 'transparent';

  return (
    <Link
      href={href}
      locale={targetLocale}
      aria-label={`${t('switchLanguage')}: ${t('switchLanguageAria')}`}
      className={cn(
        'smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[6px] border px-3.5 py-2 text-sm font-medium',
        isTransparent
          ? 'border-white/30 bg-black/30 text-white hover:border-white/55 hover:bg-black/45 focus-visible:outline-white'
          : 'border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#b7c0b8] hover:bg-[var(--bg-muted)]',
        className,
      )}
    >
      <Globe
        className={cn(
          'h-4 w-4 shrink-0',
          isTransparent ? 'text-[#5EEAD4]' : 'text-[var(--accent-primary)]',
        )}
        aria-hidden="true"
      />
      <span>{t('switchLanguage')}</span>
    </Link>
  );
}

export function LanguageSwitcher({ className, variant = 'default' }: LanguageSwitcherProps) {
  return (
    <Suspense
      fallback={
        <span
          className={cn(
            'inline-flex min-h-[44px] min-w-[82px] items-center justify-center rounded-[6px] border px-3.5 py-2 text-sm',
            variant === 'transparent'
              ? 'border-white/30 bg-black/30'
              : 'border-[var(--border-rule)] bg-[var(--bg-surface)]',
            className,
          )}
        />
      }
    >
      <LanguageSwitcherInner className={className} variant={variant} />
    </Suspense>
  );
}
