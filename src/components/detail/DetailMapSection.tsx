'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const SingleListingMap = dynamic(() => import('@/components/map/SingleListingMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] w-full animate-pulse rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-muted)] sm:h-[340px]" />
  ),
});

interface DetailMapSectionProps {
  lat: number;
  lng: number;
  label: string;
}

export function DetailMapSection({ lat, lng, label }: DetailMapSectionProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || shouldMount) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '40px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount]);

  return (
    <div ref={sentinelRef}>
      {shouldMount ? (
        <SingleListingMap lat={lat} lng={lng} label={label} />
      ) : (
        <div className="h-[300px] w-full rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-muted)] sm:h-[340px]" />
      )}
    </div>
  );
}
