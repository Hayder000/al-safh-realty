import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'السفح العقارية | Al-Safh Realty',
  robots: { index: false, follow: true },
};

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta httpEquiv="refresh" content="0;url=/ar/" />
      </head>
      <body style={{ backgroundColor: '#f6f7f5', color: '#171a1d', fontFamily: 'sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
