import * as Separator from '@radix-ui/react-separator';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { links } from '@/lib/shared';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-fd-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-fd-muted-foreground md:flex-row md:items-center">
        <Logo />
        <Separator.Root orientation="vertical" decorative className="hidden h-5 w-px bg-fd-border md:block" />
        <p>MIT licensed. Made by Lololegeek.</p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:ml-auto">
          <Link href="/docs" className="hover:text-fd-foreground">
            Docs
          </Link>
          <Link href="/docs/cli" className="hover:text-fd-foreground">
            CLI
          </Link>
          <a href={links.marketplace} className="hover:text-fd-foreground">
            Marketplace
          </a>
          <a href={links.issues} className="hover:text-fd-foreground">
            Issues
          </a>
          <a href={links.github} className="hover:text-fd-foreground">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
