'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useSavedListings } from '@/lib/storage/saved-listings';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  SideDrawerContent,
} from '@/components/ui/dialog';
import { LanguageSwitcher } from './LanguageSwitcher';

function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="2" y="18" width="24" height="7" rx="1" fill={inverted ? '#FFFFFF' : '#171A1D'} />
      <rect
        x="6"
        y="10"
        width="16"
        height="6"
        rx="1"
        fill={inverted ? 'rgba(255,255,255,0.74)' : '#525C63'}
      />
      <rect x="10" y="3" width="12" height="5" rx="1" fill={inverted ? '#5EEAD4' : '#0E5A5A'} />
    </svg>
  );
}

export function Header() {
  const t = useTranslations('nav');
  const tBrand = useTranslations('brand');
  const pathname = usePathname();
  const { count } = useSavedListings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const syncScroll = () => setScrolled(isHome ? window.scrollY > 36 : false);
    const frameId = window.requestAnimationFrame(syncScroll);
    if (!isHome) {
      return () => window.cancelAnimationFrame(frameId);
    }

    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', syncScroll);
    };
  }, [isHome]);

  const isTransparent = isHome && !scrolled;

  const navLinks = [
    { href: '/', label: t('home'), active: pathname === '/' },
    {
      href: '/listings/',
      label: t('listings'),
      active: pathname.startsWith('/listings'),
    },
    {
      href: '/saved/',
      label: t('saved'),
      active: pathname.startsWith('/saved'),
      badge: count,
    },
    {
      href: '/contact/',
      label: t('contact'),
      active: pathname.startsWith('/contact'),
    },
  ];

  return (
    <header
      data-transparent-header={isTransparent ? 'true' : 'false'}
      className={cn(
        'pt-safe sticky top-0 z-40 border-b transition-colors duration-300',
        isHome && '-mb-16',
        isTransparent
          ? 'border-white/15 bg-transparent text-white'
          : 'glass-surface border-[var(--border-rule)] text-[var(--text-primary)]',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={cn(
            'smooth-interactive inline-flex min-h-[46px] items-center gap-2.5 rounded-[6px] px-1 py-1 hover:opacity-85',
            isTransparent ? 'text-white focus-visible:outline-white' : 'text-[var(--text-primary)]',
          )}
        >
          <BrandMark inverted={isTransparent} />
          <span className="flex flex-col leading-tight">
            <span
              className={cn(
                'text-base font-bold tracking-tight',
                isTransparent ? 'text-white' : 'text-[var(--text-primary)]',
              )}
            >
              {tBrand('name')}
            </span>
            <span
              className={cn(
                'text-[11px] font-medium',
                isTransparent ? 'text-white/80' : 'text-[var(--text-secondary)]',
              )}
            >
              {tBrand('city')}
            </span>
          </span>
        </Link>

        <nav aria-label={t('home')} className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={cn(
                'smooth-interactive inline-flex min-h-[44px] items-center gap-2 rounded-[6px] px-3.5 py-2 text-sm font-medium',
                isTransparent
                  ? cn(
                      'focus-visible:outline-white',
                      item.active
                        ? 'border border-white/25 bg-black/30 text-white'
                        : 'text-white/90 hover:bg-black/25 hover:text-white',
                    )
                  : item.active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              {item.href === '/saved' ? (
                <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 ? (
                <span
                  aria-label={t('savedCountLabel', { count: item.badge })}
                  className={cn(
                    'inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                    isTransparent
                      ? 'bg-[#5EEAD4] text-[#0E2424]'
                      : 'bg-[var(--accent-primary)] text-white',
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher variant={isTransparent ? 'transparent' : 'default'} />

          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label={t('openMenu')}
                className={cn(
                  'smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border md:hidden',
                  isTransparent
                    ? 'border-white/30 bg-black/30 text-white hover:bg-black/45 focus-visible:outline-white'
                    : 'border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]',
                )}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </DialogTrigger>
            <SideDrawerContent>
              <div className="flex items-center justify-between border-b border-[var(--border-rule)] pb-4">
                <DialogTitle className="flex items-center gap-2.5 text-base font-bold text-[var(--text-primary)]">
                  <BrandMark />
                  <span>{tBrand('name')}</span>
                </DialogTitle>
                <DialogClose asChild>
                  <button
                    type="button"
                    aria-label={t('closeMenu')}
                    className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </DialogClose>
              </div>
              <DialogDescription className="sr-only">{tBrand('tagline')}</DialogDescription>

              <nav aria-label={t('home')} className="mt-5 flex flex-col gap-1.5">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={item.active ? 'page' : undefined}
                    className={cn(
                      'smooth-interactive flex min-h-[48px] items-center justify-between rounded-[6px] px-4 py-3 text-base font-medium',
                      item.active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-muted)]',
                    )}
                  >
                    <span>{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 ? (
                      <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-2 text-xs font-semibold text-white tabular-nums">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto border-t border-[var(--border-rule)] pt-4">
                <p className="text-xs text-[var(--text-secondary)]">{tBrand('address')}</p>
                <a
                  href="tel:+962700000000"
                  className="mt-2 inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent-primary)]"
                >
                  <bdi dir="ltr">{tBrand('phoneDisplay')}</bdi>
                </a>
              </div>
            </SideDrawerContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
