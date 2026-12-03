'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { AttributionControl, MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { applyRegionalLabelFilter } from '@/lib/map/basemap-filter';

const OPENFREEMAP_POSITRON = 'https://tiles.openfreemap.org/styles/positron';

interface SingleListingMapProps {
  lat: number;
  lng: number;
  label: string;
}

export default function SingleListingMap({ lat, lng, label }: SingleListingMapProps) {
  const tMap = useTranslations('map');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [tileNotice, setTileNotice] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setWorkerUrl('/workers/maplibre-gl-worker.mjs');

    const map = new MapLibreMap({
      container,
      style: OPENFREEMAP_POSITRON,
      center: [lng, lat],
      zoom: 14.1,
      attributionControl: false,
    });

    map.addControl(
      new AttributionControl({
        compact: true,
      }),
      'bottom-right',
    );

    const pin = document.createElement('div');
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', label);
    pin.style.width = '22px';
    pin.style.height = '22px';
    pin.style.borderRadius = '9999px';
    pin.style.backgroundColor = '#0e5a5a';
    pin.style.border = '3px solid #ffffff';
    pin.style.boxShadow = '0 0 0 6px rgba(14, 90, 90, 0.22), 0 4px 12px rgba(23, 26, 29, 0.25)';

    const marker = new Marker({ element: pin, anchor: 'center' }).setLngLat([lng, lat]).addTo(map);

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

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      marker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [label, lat, lng]);

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-[8px] border border-[var(--border-rule)] bg-[#e5e9e4] sm:h-[340px]">
      <div ref={containerRef} dir="ltr" data-testid="detail-map-canvas" className="h-full w-full" />

      {!mapReady ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#eaece8]/85 text-sm text-[var(--text-secondary)]">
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
      </div>
    </div>
  );
}
