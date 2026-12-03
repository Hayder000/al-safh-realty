'use client';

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
  return <SingleListingMap lat={lat} lng={lng} label={label} />;
}
