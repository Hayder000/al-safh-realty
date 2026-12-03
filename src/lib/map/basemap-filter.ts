import type { ExpressionSpecification, FilterSpecification, MapLibreMap } from 'maplibre-gl';

const TARGET_LABEL_LAYERS = [
  'label_country_1',
  'label_country_2',
  'label_country_3',
  'label_state',
];

const EXCLUDED_ISO_EXPR: ExpressionSpecification = [
  '!=',
  ['coalesce', ['get', 'iso_a2'], ''],
  'IL',
];

const EXCLUDED_NAME_EXPR: ExpressionSpecification = [
  'match',
  ['coalesce', ['get', 'name:en'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name'], ''],
  ['Israel', 'ישראל', 'إسرائيل'],
  false,
  true,
];

const filteredMaps = new WeakSet<MapLibreMap>();

/** Exclude specific country-level basemap labels from OpenFreeMap style layers before draw. */
export function applyRegionalLabelFilter(map: MapLibreMap): void {
  if (filteredMaps.has(map)) return;

  let appliedAny = false;
  for (const layerId of TARGET_LABEL_LAYERS) {
    if (!map.getLayer(layerId)) continue;
    const existing = map.getFilter(layerId);
    if (existing === false) continue;

    const nextFilter: FilterSpecification =
      existing && Array.isArray(existing)
        ? ['all', existing as ExpressionSpecification, EXCLUDED_ISO_EXPR, EXCLUDED_NAME_EXPR]
        : ['all', EXCLUDED_ISO_EXPR, EXCLUDED_NAME_EXPR];

    map.setFilter(layerId, nextFilter);
    appliedAny = true;
  }

  if (appliedAny) {
    filteredMaps.add(map);
  }
}
