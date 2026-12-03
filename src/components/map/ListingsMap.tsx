'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AttributionControl, LngLatBounds, MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import { LocateFixed, Minus, Plus, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { NEIGHBORHOOD_MAP } from '@/data/neighborhoods';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { formatJod, formatNumber } from '@/lib/format';
import { getLocalizedText, type Listing, type PropertyPurpose } from '@/lib/listings/types';
import { applyRegionalLabelFilter } from '@/lib/map/basemap-filter';
import { cn } from '@/lib/utils';

const OPENFREEMAP_POSITRON = 'https://tiles.openfreemap.org/styles/positron';
const AMMAN_CENTER: [number, number] = [35.875, 31.965];

interface ListingsMapProps {
  listings: Listing[];
  highlightedId: string | null;
  selectedId: string | null;
  focusTrigger: { id: string; nonce: number } | null;
  onSelectListing: (id: string | null) => void;
  onHoverListing: (id: string | null) => void;
}

function formatCompactMarkerPrice(priceJod: number): string {
  if (priceJod >= 1_000_000) {
    return `${(priceJod / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (priceJod >= 10_000) {
    return `${Math.round(priceJod / 1_000)}K`;
  }
  if (priceJod >= 1_000) {
    return `${(priceJod / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(priceJod);
}

export default function ListingsMap({
  listings,
  highlightedId,
  selectedId,
  focusTrigger,
  onSelectListing,
  onHoverListing,
}: ListingsMapProps) {
  const locale = useLocale() as AppLocale;
  const tMap = useTranslations('map');
  const tProp = useTranslations('property');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const listingsRef = useRef<Listing[]>(listings);
  const onSelectRef = useRef(onSelectListing);
  const onHoverRef = useRef(onHoverListing);
  const markersRef = useRef<
    Map<
      string,
      {
        marker: Marker;
        wrapper: HTMLDivElement;
        button: HTMLButtonElement;
        purpose: PropertyPurpose;
      }
    >
  >(new Map());

  const [mapReady, setMapReady] = useState(false);
  const [tileNotice, setTileNotice] = useState(false);

  const selectedListing = listings.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    listingsRef.current = listings;
  }, [listings]);

  useEffect(() => {
    onSelectRef.current = onSelectListing;
  }, [onSelectListing]);

  useEffect(() => {
    onHoverRef.current = onHoverListing;
  }, [onHoverListing]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedId) {
        onSelectListing(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectListing, selectedId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const markers = markersRef.current;

    setWorkerUrl('/workers/maplibre-gl-worker.mjs');

    const map = new MapLibreMap({
      container,
      style: OPENFREEMAP_POSITRON,
      center: AMMAN_CENTER,
      zoom: 11.2,
      attributionControl: false,
    });

    map.addControl(
      new AttributionControl({
        compact: true,
      }),
      'bottom-right',
    );

    map.on('style.load', () => {
      applyRegionalLabelFilter(map);
    });

    map.on('load', () => {
      applyRegionalLabelFilter(map);
      setTileNotice(false);
      setMapReady(true);
    });

    map.on('error', () => {
      if (!map.isStyleLoaded()) {
        setTileNotice(true);
      }
      setMapReady(true);
    });

    mapRef.current = map;

    let wasHidden = container.clientWidth === 0 || container.clientHeight === 0;
    const resizeObserver = new ResizeObserver(() => {
      const isVisible = container.clientWidth > 0 && container.clientHeight > 0;
      map.resize();
      if (wasHidden && isVisible) {
        const current = listingsRef.current;
        if (current.length === 1 && current[0]) {
          map.jumpTo({
            center: [current[0].coordinates.lng, current[0].coordinates.lat],
            zoom: 13.5,
          });
        } else if (current.length > 1) {
          const bounds = new LngLatBounds();
          for (const item of current) {
            bounds.extend([item.coordinates.lng, item.coordinates.lat]);
          }
          map.fitBounds(bounds, { padding: 56, maxZoom: 14, duration: 0 });
        }
      }
      wasHidden = !isVisible;
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current.clear();

    for (const listing of listings) {
      // Keep MapLibre's positioned marker root untouched; animate only the inner button.
      const wrapper = document.createElement('div');
      wrapper.className = 'flex items-center justify-center';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.listingId = listing.id;
      btn.dataset.purpose = listing.purpose;
      btn.dataset.testid = `map-marker-${listing.id}`;
      btn.setAttribute(
        'aria-label',
        `${tProp(`purposes.${listing.purpose}`)}: ${getLocalizedText(listing.title, locale)} - ${formatJod(listing.priceJod, locale)}`,
      );
      const isRent = listing.purpose === 'rent';
      btn.className =
        'tabular-nums inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-full border-2 border-white px-2.5 py-1 text-xs font-bold text-white shadow-md hover:scale-[1.06]';
      btn.style.backgroundColor = isRent ? '#8f4c0c' : '#0e5a5a';
      btn.style.transition =
        'transform 520ms cubic-bezier(0.16, 1, 0.3, 1), background-color 420ms cubic-bezier(0.16, 1, 0.3, 1), color 420ms cubic-bezier(0.16, 1, 0.3, 1), border-color 420ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 520ms cubic-bezier(0.16, 1, 0.3, 1)';
      btn.textContent = formatCompactMarkerPrice(listing.priceJod);

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        onSelectRef.current(listing.id);
        map.easeTo({
          center: [listing.coordinates.lng, listing.coordinates.lat],
          duration: 1000,
        });
      });

      btn.addEventListener('mouseenter', () => onHoverRef.current(listing.id));
      btn.addEventListener('mouseleave', () => onHoverRef.current(null));

      wrapper.appendChild(btn);

      const marker = new Marker({ element: wrapper, anchor: 'center' })
        .setLngLat([listing.coordinates.lng, listing.coordinates.lat])
        .addTo(map);

      markersRef.current.set(listing.id, {
        marker,
        wrapper,
        button: btn,
        purpose: listing.purpose,
      });
    }

    if (listings.length > 0) {
      if (listings.length === 1 && listings[0]) {
        map.easeTo({
          center: [listings[0].coordinates.lng, listings[0].coordinates.lat],
          zoom: 13.5,
          duration: 1050,
        });
      } else {
        const bounds = new LngLatBounds();
        for (const item of listings) {
          bounds.extend([item.coordinates.lng, item.coordinates.lat]);
        }
        map.fitBounds(bounds, { padding: 64, maxZoom: 14, duration: 1050 });
      }
    }
  }, [listings, locale, tProp]);

  useEffect(() => {
    markersRef.current.forEach(({ wrapper, button, purpose }, id) => {
      const isSelected = selectedId === id;
      const isHighlighted = highlightedId === id;
      const active = isSelected || isHighlighted;
      const isRent = purpose === 'rent';

      button.style.backgroundColor = isRent
        ? active
          ? '#703b09'
          : '#8f4c0c'
        : active
          ? '#094444'
          : '#0e5a5a';
      button.style.color = '#ffffff';
      button.style.borderColor = '#ffffff';
      button.style.transform = isSelected
        ? 'scale(1.14)'
        : isHighlighted
          ? 'scale(1.08)'
          : 'scale(1)';
      button.style.boxShadow = active
        ? '0 0 0 2.5px #171a1d, 0 10px 24px rgba(23, 26, 29, 0.28)'
        : '0 2px 8px rgba(23, 26, 29, 0.2)';

      wrapper.style.zIndex = active ? '25' : isRent ? '2' : '1';
    });
  }, [highlightedId, selectedId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusTrigger) return;
    const target = listings.find((item) => item.id === focusTrigger.id);
    if (!target) return;
    map.flyTo({
      center: [target.coordinates.lng, target.coordinates.lat],
      zoom: Math.max(map.getZoom(), 13.4),
      duration: 1200,
      essential: true,
    });
  }, [focusTrigger, listings]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map || listings.length === 0) return;
    const bounds = new LngLatBounds();
    for (const item of listings) {
      bounds.extend([item.coordinates.lng, item.coordinates.lat]);
    }
    map.fitBounds(bounds, { padding: 64, maxZoom: 14, duration: 1000 });
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[#e5e9e4]">
      {/* Map canvas stays LTR in all locales so coordinates and controls never mirror */}
      <div
        ref={containerRef}
        dir="ltr"
        data-testid="listings-map-canvas"
        className="h-full w-full"
      />

      {!mapReady ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#eaece8]/85 text-sm font-medium text-[var(--text-secondary)]">
          {tMap('loading')}
        </div>
      ) : null}

      {tileNotice ? (
        <div className="pointer-events-none absolute start-3 end-16 top-3 z-20 rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)]/95 px-3 py-2 text-xs text-[var(--text-secondary)] shadow-sm">
          {tMap('unavailable')}
        </div>
      ) : null}

      <div className="absolute end-3 top-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 680 })}
          aria-label={tMap('zoomIn')}
          className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-sm hover:bg-[var(--bg-muted)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 680 })}
          aria-label={tMap('zoomOut')}
          className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-sm hover:bg-[var(--bg-muted)]"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label={tMap('resetView')}
          className="smooth-interactive inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-surface)]/95 text-[var(--text-primary)] shadow-sm hover:bg-[var(--bg-muted)]"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {selectedListing ? (
        <div
          data-testid="map-preview-card"
          className={cn(
            'animate-editorial absolute inset-x-3 bottom-3 z-30 flex items-stretch gap-3 overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-3 shadow-xl sm:max-w-md',
          )}
        >
          {selectedListing.images[0] ? (
            <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-[6px] bg-[var(--bg-muted)]">
              <Image
                src={selectedListing.images[0].src}
                alt={getLocalizedText(selectedListing.images[0].alt, locale)}
                width={320}
                height={240}
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {getLocalizedText(NEIGHBORHOOD_MAP[selectedListing.neighborhood].name, locale)}
                </p>
                <p
                  className={cn(
                    'text-base font-bold tabular-nums',
                    selectedListing.purpose === 'rent'
                      ? 'text-[var(--accent-rent)]'
                      : 'text-[var(--accent-primary)]',
                  )}
                >
                  {formatJod(selectedListing.priceJod, locale)}
                  {selectedListing.purpose === 'rent' ? (
                    <span className="ms-1 text-[11px] font-normal text-[var(--text-secondary)]">
                      {tProp('perMonth')}
                    </span>
                  ) : null}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectListing(null)}
                aria-label={tMap('closePreview')}
                className="-me-1.5 -mt-1.5 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {getLocalizedText(selectedListing.title, locale)}
            </p>

            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span className="tabular-nums">
                {formatNumber(selectedListing.areaSqm, locale)} {tProp('sqmUnit')}
              </span>
              <Link
                href={`/listings/${selectedListing.slug}/`}
                className="inline-flex min-h-[46px] min-w-[46px] items-center font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {tMap('openDetail')}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
