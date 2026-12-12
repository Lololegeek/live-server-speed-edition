'use client';
import { SiGithub } from '@icons-pack/react-simple-icons';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { BookOpen, Bot, ChevronDown, Moon, Search, Settings2, Sun, Terminal } from 'lucide-react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { links } from '@/lib/shared';

const docs = [
  { href: '/docs', title: 'Introduction', text: 'What it does and where it runs', icon: BookOpen },
  { href: '/docs/cli', title: 'Command line', text: 'live-server-se in any terminal', icon: Terminal },
  { href: '/docs/cli/ai-agents', title: 'AI agents', text: 'JSON events, no browser popups', icon: Bot },
  { href: '/docs/extension/settings', title: 'Settings', text: 'Every liveServerSpeed option', icon: Settings2 },
];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme !== 'light';
  return (
    <Tooltip content={dark ? 'Light theme' : 'Dark theme'}>
      <button
        type="button"
        aria-label="Toggle theme"
        onClick={() => setTheme(dark ? 'light' : 'dark')}
        className="inline-flex size-9 items-center justify-center rounded-lg text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
      >
        <Sun className="hidden size-4 dark:block" />
        <Moon className="size-4 dark:hidden" />
      </button>
    </Tooltip>
  );
}

export function SiteHeader() {
  const { setOpenSearch } = useSearchContext();
  return (
    <header className="sticky top-0 z-40 border-b border-fd-border/60 bg-fd-background/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" aria-label="Home">
          <Logo />
        </Link>
        <NavigationMenu.Root className="relative hidden md:block">
          <NavigationMenu.List className="flex items-center gap-1 text-sm">
            <NavigationMenu.Item>
              <NavigationMenu.Trigger className="group inline-flex h-9 items-center gap-1 rounded-lg px-3 text-fd-muted-foreground hover:text-fd-foreground data-[state=open]:text-fd-foreground">
                Docs
                <ChevronDown className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content className="absolute left-0 top-full mt-2 w-[440px] rounded-xl border border-fd-border bg-fd-popover p-2 shadow-2xl data-[motion=from-start]:animate-in data-[motion=from-start]:fade-in">
                <ul className="grid grid-cols-2 gap-1">
                  {docs.map((d) => (
                    <li key={d.href}>
                      <NavigationMenu.Link asChild>
                        <Link href={d.href} className="flex gap-3 rounded-lg p-3 hover:bg-fd-accent">
                          <d.icon className="mt-0.5 size-4 shrink-0 text-fd-primary" />
                          <span>
                            <span className="block font-medium">{d.title}</span>
                            <span className="block text-xs text-fd-muted-foreground">{d.text}</span>
                          </span>
                        </Link>
                      </NavigationMenu.Link>
                    </li>
                  ))}
                </ul>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
            {[
              ['CLI', '#cli'],
              ['Agents', '#agents'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <NavigationMenu.Item key={href}>
                <NavigationMenu.Link asChild>
                  <a
                    href={href}
                    className="inline-flex h-9 items-center rounded-lg px-3 text-fd-muted-foreground hover:text-fd-foreground"
                  >
                    {label}
                  </a>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>
        </NavigationMenu.Root>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOpenSearch(true)}
            className={cn(
              'hidden h-9 items-center gap-2 rounded-lg border border-fd-border bg-fd-card px-3 text-sm text-fd-muted-foreground hover:text-fd-foreground sm:inline-flex',
            )}
          >
            <Search className="size-4" />
            Search docs
            <kbd className="rounded border border-fd-border px-1.5 font-mono text-[10px]">Ctrl K</kbd>
          </button>
          <ThemeToggle />
          <Tooltip content="GitHub">
            <a
              href={links.github}
              aria-label="GitHub repository"
              className="inline-flex size-9 items-center justify-center rounded-lg text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
            >
              <SiGithub className="size-4" />
            </a>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
