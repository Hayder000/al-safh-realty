'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function RootRedirectPage() {
  useEffect(() => {
    window.location.replace('/ar/');
  }, []);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-base font-medium">جارٍ التحويل إلى السفح العقارية…</p>
      <div className="flex gap-4 text-sm">
        <Link
          href="/ar/"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 underline"
        >
          العربية
        </Link>
        <Link
          href="/en/"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 underline"
        >
          English
        </Link>
      </div>
    </main>
  );
}
