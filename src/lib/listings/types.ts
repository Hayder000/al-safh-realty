import type { AppLocale } from '@/i18n/routing';

export type PropertyPurpose = 'sale' | 'rent';
export type PropertyType = 'apartment' | 'villa' | 'office' | 'land';
export type CityId = 'amman' | 'aqaba' | 'irbid';

export type NeighborhoodId =
  | 'abdoun'
  | 'sweifieh'
  | 'dabouq'
  | 'khalda'
  | 'jabal-amman'
  | 'shmeisani'
  | 'tla-al-ali'
  | 'um-uthaina'
  | 'aqaba-tala'
  | 'irbid-university';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ListingImage {
  src: string;
  alt: LocalizedText;
}

export interface Listing {
  id: string;
  refCode: string;
  slug: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  city: CityId;
  neighborhood: NeighborhoodId;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  priceJod: number;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  floor: number | null;
  furnished: boolean | null;
  yearBuilt: number | null;
  featured: boolean;
  createdAt: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  features: LocalizedText[];
  images: ListingImage[];
}

export type BedroomsFilter = 'any' | '1' | '2' | '3' | '4+';
export type FurnishedFilter = 'any' | 'yes' | 'no';
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'area-desc' | 'newest';

export interface ListingFilterState {
  purpose: PropertyPurpose | 'all';
  type: PropertyType | 'all';
  neighborhood: NeighborhoodId | 'all';
  minPrice?: number;
  maxPrice?: number;
  beds: BedroomsFilter;
  minArea?: number;
  maxArea?: number;
  furnished: FurnishedFilter;
  sort: SortOption;
  q: string;
}

export interface NeighborhoodMeta {
  id: NeighborhoodId;
  city: CityId;
  name: LocalizedText;
  descriptor: LocalizedText;
  center: {
    lat: number;
    lng: number;
  };
  image: string;
}

export interface NeighborhoodSummary extends NeighborhoodMeta {
  totalCount: number;
  saleCount: number;
  rentCount: number;
  avgSalePerSqm: number | null;
}

export function getLocalizedText(text: LocalizedText, locale: AppLocale): string {
  return locale === 'ar' ? text.ar : text.en;
}
