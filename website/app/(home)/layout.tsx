import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/home/footer';
import { SiteHeader } from '@/components/home/header';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
