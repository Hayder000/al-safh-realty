import type { Metadata } from 'next';
import { Check, ChevronRight } from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import { Link } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { formatJod, formatNumber, getSiteUrl } from '@/lib/format';
import { getAllListings, getListingBySlug, getSimilarListings } from '@/lib/listings/repository';
import { getLocalizedText } from '@/lib/listings/types';
import { buildLocalizedAlternates } from '@/lib/seo';
import { Badge } from '@/components/ui/badge';
import { ListingCard } from '@/components/listings/ListingCard';
import { ListingGallery } from '@/components/detail/ListingGallery';
import { DetailActions } from '@/components/detail/DetailActions';
import { DetailMapSection } from '@/components/detail/DetailMapSection';
import { MortgageCalculator } from '@/components/detail/MortgageCalculator';

export function generateStaticParams() {
  const listings = getAllListings();
  return routing.locales.flatMap((locale) =>
    listings.map((listing) => ({
      locale,
      slug: listing.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const listing = getListingBySlug(slug);

  if (!listing) {
    return { title: 'Al-Safh Realty' };
  }

  const title = getLocalizedText(listing.title, resolved);
  const summary = getLocalizedText(listing.summary, resolved);
  const brand = resolved === 'ar' ? 'السفح العقارية' : 'Al-Safh Realty';
  const baseUrl = getSiteUrl();
  const cover = listing.images[0]?.src;

  return {
    title: `${title} | ${brand}`,
    description: summary,
    alternates: buildLocalizedAlternates(resolved, `/listings/${listing.slug}`),
    openGraph: {
      title: `${title} | ${brand}`,
      description: summary,
      images: cover ? [{ url: `${baseUrl}${cover}` }] : undefined,
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolved: AppLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  const listing = getListingBySlug(slug);
  if (!listing) {
    notFound();
  }

  const tDetail = await getTranslations({ locale: resolved, namespace: 'detail' });
  const tProp = await getTranslations({ locale: resolved, namespace: 'property' });

  const neighborhood = NEIGHBORHOOD_MAP[listing.neighborhood];
  const title = getLocalizedText(listing.title, resolved);
  const description = getLocalizedText(listing.description, resolved);
  const priceText = formatJod(listing.priceJod, resolved);
  const pricePerSqm =
    listing.purpose === 'sale' && listing.areaSqm > 0
      ? Math.round(listing.priceJod / listing.areaSqm)
      : null;

  const similar = getSimilarListings(listing, 3);
  const floorLabel =
    listing.floor === null
      ? tProp('furnished.na')
      : listing.floor === 0
        ? tProp('groundFloor')
        : tProp('floorNumber', { floor: listing.floor });

  const furnishedLabel =
    listing.furnished === null
      ? tProp('furnished.na')
      : listing.furnished
        ? tProp('furnished.yes')
        : tProp('furnished.no');

  const specs = [
    {
      label: tDetail('purposeLabel'),
      value: tProp(`purposes.${listing.purpose}`),
    },
    {
      label: tDetail('typeLabel'),
      value: tProp(`types.${listing.type}`),
    },
    {
      label: tDetail('cityLabel'),
      value: `${tProp(`cities.${listing.city}`)} — ${getLocalizedText(neighborhood.name, resolved)}`,
    },
    {
      label: tDetail('areaLabel'),
      value: `${formatNumber(listing.areaSqm, resolved)} ${tProp('sqmUnit')}`,
      numeric: true,
    },
    ...(listing.bedrooms > 0
      ? [
          {
            label: tDetail('bedroomsLabel'),
            value: formatNumber(listing.bedrooms, resolved),
            numeric: true,
          },
        ]
      : []),
    ...(listing.bathrooms > 0
      ? [
          {
            label: tDetail('bathroomsLabel'),
            value: formatNumber(listing.bathrooms, resolved),
            numeric: true,
          },
        ]
      : []),
    {
      label: tProp('floorLabel'),
      value: floorLabel,
    },
    {
      label: tDetail('furnishedLabel'),
      value: furnishedLabel,
    },
    ...(listing.yearBuilt !== null
      ? [
          {
            label: tDetail('yearBuilt'),
            value: String(listing.yearBuilt),
            numeric: true,
          },
        ]
      : []),
    {
      label: tDetail('refLabel'),
      value: listing.refCode,
      mono: true,
    },
  ];

  const baseUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: title,
    description: getLocalizedText(listing.summary, resolved),
    url: `${baseUrl}/${resolved}/listings/${listing.slug}/`,
    datePosted: listing.createdAt,
    image: listing.images.map((img) => `${baseUrl}${img.src}`),
    offers: {
      '@type': 'Offer',
      price: listing.priceJod,
      priceCurrency: 'JOD',
      availability: 'https://schema.org/InStock',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: getLocalizedText(neighborhood.name, resolved),
      addressRegion: tProp(`cities.${listing.city}`),
      addressCountry: 'JO',
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label={tDetail('breadcrumbsListings')}
        className="animate-soft-fade mb-4 flex flex-wrap items-center gap-1 text-xs text-[var(--text-secondary)]"
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-[44px] items-center hover:text-[var(--accent-primary)]"
        >
          {tDetail('breadcrumbsHome')}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
        <Link
          href="/listings/"
          className="inline-flex min-h-[46px] min-w-[46px] items-center hover:text-[var(--accent-primary)]"
        >
          {tDetail('breadcrumbsListings')}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
        <span className="truncate font-medium text-[var(--text-primary)]">{title}</span>
      </nav>

      <div className="animate-hero-glide">
        <ListingGallery images={listing.images} title={title} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="animate-editorial border-b border-[var(--border-rule)] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={listing.purpose === 'sale' ? 'solid' : 'neutral'}
                className={
                  listing.purpose === 'rent'
                    ? 'border-transparent bg-[var(--accent-rent)] text-white'
                    : undefined
                }
              >
                {tProp(`purposes.${listing.purpose}`)}
              </Badge>
              <Badge variant="neutral">{tProp(`types.${listing.type}`)}</Badge>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {listing.refCode}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
              {getLocalizedText(neighborhood.name, resolved)} — {tProp(`cities.${listing.city}`)}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-4 lg:hidden">
              <p className="text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
                {priceText}
                {listing.purpose === 'rent' ? (
                  <span className="ms-1.5 text-sm font-medium text-[var(--text-secondary)]">
                    {tProp('perMonth')}
                  </span>
                ) : null}
              </p>
              {pricePerSqm !== null ? (
                <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                  {formatNumber(pricePerSqm, resolved)} {tProp('perSqm')}
                </span>
              ) : null}
            </div>
          </div>

          <section aria-labelledby="specs-heading" className="animate-editorial-delay-1">
            <h2 id="specs-heading" className="text-lg font-bold text-[var(--text-primary)]">
              {tDetail('specsTitle')}
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-3.5"
                >
                  <dt className="text-xs text-[var(--text-secondary)]">{spec.label}</dt>
                  <dd
                    className={`mt-1 text-sm font-semibold text-[var(--text-primary)] ${
                      spec.numeric ? 'tabular-nums' : ''
                    } ${spec.mono ? 'font-mono' : ''}`}
                  >
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="desc-heading" className="animate-editorial-delay-2">
            <h2 id="desc-heading" className="text-lg font-bold text-[var(--text-primary)]">
              {tDetail('descriptionTitle')}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          </section>

          <section aria-labelledby="features-heading" className="animate-editorial-delay-2">
            <h2 id="features-heading" className="text-lg font-bold text-[var(--text-primary)]">
              {tDetail('featuresTitle')}
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {listing.features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2.5 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <span>{getLocalizedText(feature, resolved)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="location-heading" className="animate-editorial-delay-3">
            <div className="mb-3">
              <h2 id="location-heading" className="text-lg font-bold text-[var(--text-primary)]">
                {tDetail('locationTitle')}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{tDetail('locationNote')}</p>
            </div>
            <DetailMapSection
              lat={listing.coordinates.lat}
              lng={listing.coordinates.lng}
              label={title}
            />
          </section>

          {listing.purpose === 'sale' ? (
            <div className="animate-editorial-delay-3">
              <MortgageCalculator priceJod={listing.priceJod} />
            </div>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24">
            <div className="animate-editorial-delay-1 space-y-5 rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  {tProp(`purposes.${listing.purpose}`)}
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {priceText}
                  {listing.purpose === 'rent' ? (
                    <span className="ms-1.5 text-sm font-medium text-[var(--text-secondary)]">
                      {tProp('perMonth')}
                    </span>
                  ) : null}
                </p>
                {pricePerSqm !== null ? (
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                    {formatNumber(pricePerSqm, resolved)} {tProp('perSqm')}
                  </p>
                ) : null}
              </div>

              <div className="border-t border-[var(--border-rule)] pt-4">
                <DetailActions listing={listing} />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 ? (
        <section
          aria-labelledby="similar-heading"
          className="animate-editorial-delay-2 mt-14 border-t border-[var(--border-rule)] pt-10"
        >
          <h2 id="similar-heading" className="text-xl font-bold text-[var(--text-primary)]">
            {tDetail('similarTitle')}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
