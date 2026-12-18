import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import { appName, links } from '@/lib/shared';
import './global.css';

export const metadata: Metadata = {
  metadataBase: new URL(links.site),
  title: { default: 'Live Server Speed Edition', template: '%s · Live Server SE' },
  description:
    'Live reload for static sites, PHP and JavaScript dev servers, in VS Code or from the terminal with live-server-se.',
  openGraph: {
    type: 'website',
    siteName: appName,
    url: '/',
    images: '/og/home.png',
  },
  twitter: { card: 'summary_large_image' },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
