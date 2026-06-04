import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'WeatherSphere - Weather Intelligence Platform',
  description:
    'Enterprise-grade weather intelligence platform with real-time forecasts, air quality monitoring, and severe weather alerts.',
  keywords: [
    'weather',
    'forecast',
    'air quality',
    'weather alerts',
    'WeatherSphere',
  ],
  authors: [{ name: 'WeatherSphere' }],
  openGraph: {
    title: 'WeatherSphere - Weather Intelligence Platform',
    description:
      'Enterprise-grade weather intelligence platform with real-time forecasts, air quality monitoring, and severe weather alerts.',
    type: 'website',
    siteName: 'WeatherSphere',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WeatherSphere - Weather Intelligence Platform',
    description:
      'Enterprise-grade weather intelligence platform with real-time forecasts, air quality monitoring, and severe weather alerts.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${inter.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
