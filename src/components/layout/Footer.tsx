import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { buildWhatsAppUrl } from '@/lib/format';

export function Footer() {
  const locale = useLocale();
  const t = useTranslations('footer');
  const tBrand = useTranslations('brand');
  const tNav = useTranslations('nav');
  const tContact = useTranslations('contact');
  const year = 2026;

  const corridorLinks = [
    { href: '/listings/?neighborhood=abdoun', labelAr: 'عبدون', labelEn: 'Abdoun' },
    { href: '/listings/?neighborhood=dabouq', labelAr: 'دابوق', labelEn: 'Dabouq' },
    { href: '/listings/?neighborhood=sweifieh', labelAr: 'الصويفية', labelEn: 'Sweifieh' },
    { href: '/listings/?neighborhood=jabal-amman', labelAr: 'جبل عمّان', labelEn: 'Jabal Amman' },
    { href: '/listings/?neighborhood=aqaba-tala', labelAr: 'العقبة', labelEn: 'Aqaba' },
  ];

  const isArabic = locale === 'ar';

  return (
    <footer className="border-t border-[var(--border-rule)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-base font-bold text-[var(--text-primary)]">{tBrand('name')}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed">{t('aboutBody')}</p>
            <p className="mt-4 text-xs text-[var(--text-secondary)]">{tBrand('address')}</p>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('exploreTitle')}
            </h2>
            <ul className="mt-3 flex flex-col gap-1 text-sm">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
                >
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/listings/"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
                >
                  {tNav('listings')}
                </Link>
              </li>
              <li>
                <Link
                  href="/saved/"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
                >
                  {tNav('saved')}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
                >
                  {tNav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('corridorsTitle')}
            </h2>
            <ul className="mt-3 flex flex-col gap-1 text-sm">
              {corridorLinks.map((corridor) => (
                <li key={corridor.href}>
                  <Link
                    href={corridor.href}
                    className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
                  >
                    {isArabic ? corridor.labelAr : corridor.labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('contactTitle')}
            </h2>
            <div className="mt-3 flex flex-col gap-1.5 text-sm">
              <a
                href="tel:+962700000000"
                className="inline-flex min-h-[44px] items-center font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
              >
                <bdi dir="ltr">{tBrand('phoneDisplay')}</bdi>
              </a>
              <a
                href={buildWhatsAppUrl(tContact('whatsappGenericTemplate'))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center font-medium text-[var(--accent-primary)] hover:underline"
              >
                {tContact('whatsappButton')}
              </a>
              <p className="text-xs">{tContact('officeHours')}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-rule)] pt-6 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>{t('copyright', { year })}</p>
          <p className="font-medium text-[var(--text-primary)]">{t('credit')}</p>
          <p>{t('dataCredit')}</p>
        </div>
      </div>
    </footer>
  );
}
