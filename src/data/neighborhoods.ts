import type { NeighborhoodId, NeighborhoodMeta } from '@/lib/listings/types';

export const NEIGHBORHOODS: NeighborhoodMeta[] = [
  {
    id: 'abdoun',
    city: 'amman',
    name: { ar: 'عبدون', en: 'Abdoun' },
    descriptor: {
      ar: 'محور دبلوماسي وسكني راقٍ بإطلالات غرب عمّان',
      en: 'Diplomatic & upscale residential slopes in West Amman',
    },
    center: { lat: 31.9442, lng: 35.8888 },
    image: '/images/neighborhoods/abdoun.webp',
  },
  {
    id: 'dabouq',
    city: 'amman',
    name: { ar: 'دابوق', en: 'Dabouq' },
    descriptor: {
      ar: 'فلل مستقلة وأراضٍ مرتفعة محاطة بالمساحات الخضراء',
      en: 'Private limestone estates and elevated wooded parcels',
    },
    center: { lat: 31.9905, lng: 35.8225 },
    image: '/images/neighborhoods/dabouq.webp',
  },
  {
    id: 'sweifieh',
    city: 'amman',
    name: { ar: 'الصويفية', en: 'Sweifieh' },
    descriptor: {
      ar: 'شقق حديثة ومكاتب أعمال في قلب الحركة التجارية',
      en: 'Contemporary apartments and boutique commercial floors',
    },
    center: { lat: 31.9548, lng: 35.8622 },
    image: '/images/neighborhoods/sweifieh.webp',
  },
  {
    id: 'khalda',
    city: 'amman',
    name: { ar: 'خلدا', en: 'Khalda' },
    descriptor: {
      ar: 'أحياء عائلية هادئة وأراضٍ سكنية عالية النمو',
      en: 'Quiet family avenues and zoned residential development plots',
    },
    center: { lat: 32.0012, lng: 35.8475 },
    image: '/images/neighborhoods/khalda.webp',
  },
  {
    id: 'jabal-amman',
    city: 'amman',
    name: { ar: 'جبل عمّان', en: 'Jabal Amman' },
    descriptor: {
      ar: 'بيوت حجرية تراثية مجددة وشقق بإطلالات تاريخية',
      en: 'Restored limestone heritage residences near the 1st–4th Circles',
    },
    center: { lat: 31.9522, lng: 35.9154 },
    image: '/images/neighborhoods/jabal-amman.webp',
  },
  {
    id: 'shmeisani',
    city: 'amman',
    name: { ar: 'الشميساني', en: 'Shmeisani' },
    descriptor: {
      ar: 'المركز المالي للمكاتب والشركات والمقرات التنفيذية',
      en: 'Established corporate district for Grade-A offices',
    },
    center: { lat: 31.9698, lng: 35.9012 },
    image: '/images/neighborhoods/shmeisani.webp',
  },
  {
    id: 'tla-al-ali',
    city: 'amman',
    name: { ar: 'تلاع العلي', en: "Tla' Al Ali" },
    descriptor: {
      ar: 'شقق واسعة وسهولة وصول إلى شارع المدينة المنورة',
      en: 'Spacious family apartments with fast corridor connectivity',
    },
    center: { lat: 31.9958, lng: 35.8732 },
    image: '/images/neighborhoods/tla-al-ali.webp',
  },
  {
    id: 'um-uthaina',
    city: 'amman',
    name: { ar: 'أم أذينة', en: 'Um Uthaina' },
    descriptor: {
      ar: 'مكاتب بوتيك وشقق سكنية بين الدوارين الخامس والسادس',
      en: 'Refined mixed-use addresses between 5th and 6th Circles',
    },
    center: { lat: 31.9636, lng: 35.8758 },
    image: '/images/neighborhoods/um-uthaina.webp',
  },
  {
    id: 'aqaba-tala',
    city: 'aqaba',
    name: { ar: 'العقبة — تالا باي والميناء', en: 'Aqaba — Coastal & Marina' },
    descriptor: {
      ar: 'فلل ساحلية وشقق عطلات وأراضٍ استثمارية على البحر الأحمر',
      en: 'Red Sea waterfront residences and coastal investment plots',
    },
    center: { lat: 29.4235, lng: 34.9785 },
    image: '/images/neighborhoods/aqaba-tala.webp',
  },
  {
    id: 'irbid-university',
    city: 'irbid',
    name: { ar: 'إربد — الحي الشرقي والجامعة', en: 'Irbid — University & East' },
    descriptor: {
      ar: 'مساكن حديثة ومكاتب وأراضٍ استثمارية في شمال المملكة',
      en: 'Modern stone residences and plots across northern Jordan',
    },
    center: { lat: 32.5364, lng: 35.8576 },
    image: '/images/neighborhoods/irbid-university.webp',
  },
];

export const NEIGHBORHOOD_MAP: Record<NeighborhoodId, NeighborhoodMeta> = Object.fromEntries(
  NEIGHBORHOODS.map((n) => [n.id, n]),
) as Record<NeighborhoodId, NeighborhoodMeta>;
