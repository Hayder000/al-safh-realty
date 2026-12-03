import rawListings from '@/data/listings.json';
import { NEIGHBORHOODS } from '@/data/neighborhoods';
import type { Listing, ListingFilterState, NeighborhoodId, NeighborhoodSummary } from './types';

const LISTINGS: Listing[] = rawListings as Listing[];

const LISTING_BY_SLUG = new Map<string, Listing>(LISTINGS.map((item) => [item.slug, item]));
const LISTING_BY_ID = new Map<string, Listing>(LISTINGS.map((item) => [item.id, item]));

export function getAllListings(): Listing[] {
  return LISTINGS;
}

export function getListingBySlug(slug: string): Listing | undefined {
  return LISTING_BY_SLUG.get(slug);
}

export function getListingById(id: string): Listing | undefined {
  return LISTING_BY_ID.get(id);
}

export function getListingsByIds(ids: string[]): Listing[] {
  const result: Listing[] = [];
  for (const id of ids) {
    const item = LISTING_BY_ID.get(id);
    if (item) result.push(item);
  }
  return result;
}

export function getFeaturedListings(limit = 6): Listing[] {
  return LISTINGS.filter((item) => item.featured).slice(0, limit);
}

export function getSimilarListings(target: Listing, limit = 3): Listing[] {
  const scored = LISTINGS.filter((item) => item.id !== target.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.purpose === target.purpose) score += 4;
      if (candidate.type === target.type) score += 3;
      if (candidate.neighborhood === target.neighborhood) score += 3;
      if (candidate.city === target.city) score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || b.candidate.priceJod - a.candidate.priceJod);

  return scored.slice(0, limit).map((entry) => entry.candidate);
}

export function filterAndSortListings(filters: ListingFilterState): Listing[] {
  const query = filters.q.trim().toLowerCase();

  const filtered = LISTINGS.filter((item) => {
    if (filters.purpose !== 'all' && item.purpose !== filters.purpose) return false;
    if (filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters.neighborhood !== 'all' && item.neighborhood !== filters.neighborhood) return false;

    if (typeof filters.minPrice === 'number' && item.priceJod < filters.minPrice) return false;
    if (typeof filters.maxPrice === 'number' && item.priceJod > filters.maxPrice) return false;

    if (typeof filters.minArea === 'number' && item.areaSqm < filters.minArea) return false;
    if (typeof filters.maxArea === 'number' && item.areaSqm > filters.maxArea) return false;

    if (filters.beds !== 'any') {
      if (filters.beds === '4+') {
        if (item.bedrooms < 4) return false;
      } else {
        const minBeds = Number.parseInt(filters.beds, 10);
        if (item.bedrooms !== minBeds) return false;
      }
    }

    if (filters.furnished === 'yes' && item.furnished !== true) return false;
    if (filters.furnished === 'no' && item.furnished !== false) return false;

    if (query) {
      const searchable = [
        item.title.ar,
        item.title.en,
        item.summary.ar,
        item.summary.en,
        item.refCode,
        item.neighborhood,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  return filtered.toSorted((a, b) => {
    switch (filters.sort) {
      case 'price-asc':
        return a.priceJod - b.priceJod;
      case 'price-desc':
        return b.priceJod - a.priceJod;
      case 'area-desc':
        return b.areaSqm - a.areaSqm;
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt);
      case 'featured':
      default: {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }
    }
  });
}

export function getNeighborhoodSummaries(): NeighborhoodSummary[] {
  const byNeighborhood = new Map<NeighborhoodId, Listing[]>();

  for (const item of LISTINGS) {
    const existing = byNeighborhood.get(item.neighborhood) ?? [];
    existing.push(item);
    byNeighborhood.set(item.neighborhood, existing);
  }

  return NEIGHBORHOODS.map((meta) => {
    const items = byNeighborhood.get(meta.id) ?? [];
    const saleItems = items.filter((item) => item.purpose === 'sale' && item.areaSqm > 0);
    const rentItems = items.filter((item) => item.purpose === 'rent');
    const avgSalePerSqm =
      saleItems.length > 0
        ? Math.round(
            saleItems.reduce((sum, item) => sum + item.priceJod / item.areaSqm, 0) /
              saleItems.length,
          )
        : null;

    return {
      ...meta,
      totalCount: items.length,
      saleCount: saleItems.length,
      rentCount: rentItems.length,
      avgSalePerSqm,
    };
  });
}
