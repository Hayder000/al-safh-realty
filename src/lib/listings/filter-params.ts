import { NEIGHBORHOODS } from '@/data/neighborhoods';
import type {
  BedroomsFilter,
  FurnishedFilter,
  ListingFilterState,
  NeighborhoodId,
  PropertyPurpose,
  PropertyType,
  SortOption,
} from './types';

export const DEFAULT_FILTER_STATE: ListingFilterState = {
  purpose: 'all',
  type: 'all',
  neighborhood: 'all',
  beds: 'any',
  furnished: 'any',
  sort: 'featured',
  q: '',
};

const VALID_PURPOSES = new Set<PropertyPurpose>(['sale', 'rent']);
const VALID_TYPES = new Set<PropertyType>(['apartment', 'villa', 'office', 'land']);
const VALID_NEIGHBORHOODS = new Set<NeighborhoodId>(NEIGHBORHOODS.map((n) => n.id));
const VALID_BEDS = new Set<BedroomsFilter>(['any', '1', '2', '3', '4+']);
const VALID_FURNISHED = new Set<FurnishedFilter>(['any', 'yes', 'no']);
const VALID_SORTS = new Set<SortOption>([
  'featured',
  'price-asc',
  'price-desc',
  'area-desc',
  'newest',
]);

function parsePositiveInt(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number.parseInt(raw, 10);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return num;
}

export function parseFiltersFromSearchParams(params: {
  get: (key: string) => string | null;
}): ListingFilterState {
  const purposeRaw = params.get('purpose');
  const typeRaw = params.get('type');
  const neighborhoodRaw = params.get('neighborhood');
  const bedsRaw = params.get('beds');
  const furnishedRaw = params.get('furnished');
  const sortRaw = params.get('sort');
  const qRaw = params.get('q')?.trim() ?? '';

  return {
    purpose:
      purposeRaw && VALID_PURPOSES.has(purposeRaw as PropertyPurpose)
        ? (purposeRaw as PropertyPurpose)
        : 'all',
    type: typeRaw && VALID_TYPES.has(typeRaw as PropertyType) ? (typeRaw as PropertyType) : 'all',
    neighborhood:
      neighborhoodRaw && VALID_NEIGHBORHOODS.has(neighborhoodRaw as NeighborhoodId)
        ? (neighborhoodRaw as NeighborhoodId)
        : 'all',
    minPrice: parsePositiveInt(params.get('minPrice')),
    maxPrice: parsePositiveInt(params.get('maxPrice')),
    beds:
      bedsRaw && VALID_BEDS.has(bedsRaw as BedroomsFilter) ? (bedsRaw as BedroomsFilter) : 'any',
    minArea: parsePositiveInt(params.get('minArea')),
    maxArea: parsePositiveInt(params.get('maxArea')),
    furnished:
      furnishedRaw && VALID_FURNISHED.has(furnishedRaw as FurnishedFilter)
        ? (furnishedRaw as FurnishedFilter)
        : 'any',
    sort: sortRaw && VALID_SORTS.has(sortRaw as SortOption) ? (sortRaw as SortOption) : 'featured',
    q: qRaw,
  };
}

export function serializeFiltersToQuery(filters: ListingFilterState): string {
  const params = new URLSearchParams();

  if (filters.purpose !== 'all') params.set('purpose', filters.purpose);
  if (filters.type !== 'all') params.set('type', filters.type);
  if (filters.neighborhood !== 'all') params.set('neighborhood', filters.neighborhood);
  if (typeof filters.minPrice === 'number' && filters.minPrice > 0) {
    params.set('minPrice', String(filters.minPrice));
  }
  if (typeof filters.maxPrice === 'number' && filters.maxPrice > 0) {
    params.set('maxPrice', String(filters.maxPrice));
  }
  if (filters.beds !== 'any') params.set('beds', filters.beds);
  if (typeof filters.minArea === 'number' && filters.minArea > 0) {
    params.set('minArea', String(filters.minArea));
  }
  if (typeof filters.maxArea === 'number' && filters.maxArea > 0) {
    params.set('maxArea', String(filters.maxArea));
  }
  if (filters.furnished !== 'any') params.set('furnished', filters.furnished);
  if (filters.sort !== 'featured') params.set('sort', filters.sort);
  if (filters.q.trim()) params.set('q', filters.q.trim());

  return params.toString();
}

export function countActiveFilters(filters: ListingFilterState): number {
  let count = 0;
  if (filters.purpose !== 'all') count += 1;
  if (filters.type !== 'all') count += 1;
  if (filters.neighborhood !== 'all') count += 1;
  if (typeof filters.minPrice === 'number') count += 1;
  if (typeof filters.maxPrice === 'number') count += 1;
  if (filters.beds !== 'any') count += 1;
  if (typeof filters.minArea === 'number') count += 1;
  if (typeof filters.maxArea === 'number') count += 1;
  if (filters.furnished !== 'any') count += 1;
  if (filters.q.trim()) count += 1;
  return count;
}
