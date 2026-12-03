import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getSiteUrl } from '@/lib/format';
import { getAllListings } from '@/lib/listings/repository';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const staticPaths = ['', '/listings', '/saved', '/contact'];
  const listings = getAllListings();

  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    const suffix = path === '' ? '/' : `${path}/`;
    for (const locale of routing.locales) {
      entries.push({
        url: `${baseUrl}/${locale}${suffix}`,
        lastModified: new Date('2026-12-01'),
        changeFrequency: path === '' || path === '/listings' ? 'weekly' : 'monthly',
        priority: path === '' ? 1.0 : path === '/listings' ? 0.9 : 0.7,
      });
    }
  }

  for (const listing of listings) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${baseUrl}/${locale}/listings/${listing.slug}/`,
        lastModified: new Date(listing.createdAt),
        changeFrequency: 'weekly',
        priority: listing.featured ? 0.85 : 0.75,
      });
    }
  }

  return entries;
}
