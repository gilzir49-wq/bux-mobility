import type { Metadata, Viewport } from 'next';
import { Heebo, Oswald } from 'next/font/google';
import './globals.css';
import ServiceWorker from '@/components/ServiceWorker';

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '700', '800', '900'],
  variable: '--font-heebo',
  display: 'swap',
});

// Athletic condensed display face for English movement names, numbers and
// category badges — keeps CrossFit terminology looking sporty inside Hebrew UI.
const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-oswald',
  display: 'swap',
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: 'BUX Mobility — מיפוי הגוף',
  description:
    'כלי ראשוני לטיפול בכאבים ומגבלות תנועה מאימונים. מסמנים איפה כואב, בוחרים תנועות וזמן — ומקבלים תרגול מובנה ובטוח. 🦌 CrossFit BUX',
  manifest: `${basePath}/manifest.json`,
  applicationName: 'BUX Mobility',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BUX Mobility',
  },
  icons: {
    icon: `${basePath}/icons/icon-192.png`,
    apple: `${basePath}/icons/icon-192.png`,
  },
};

export const viewport: Viewport = {
  themeColor: '#1E4D2B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${oswald.variable}`}>
      <body
        style={{
          ['--font-app' as any]: 'var(--font-heebo), system-ui, sans-serif',
        }}
      >
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
