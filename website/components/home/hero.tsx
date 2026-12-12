import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { links } from '@/lib/shared';
import { LiveDemo } from './live-demo';
import { Reveal } from './reveal';

const quick = 'live-server-se --port 0 --no-open --json';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-24">
        <Reveal>
          <a
            href="#cli"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-card px-3 py-1 font-mono text-xs text-fd-muted-foreground hover:text-fd-foreground"
          >
            <span className="rounded-full bg-fd-primary px-1.5 text-[10px] font-semibold uppercase text-fd-primary-foreground">
              new
            </span>
            1.3.0 ships a command line mode
            <ArrowRight className="size-3" />
          </a>
          <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tighter md:text-6xl">
            You save.
            <br />
            <span className="text-fd-primary">It&apos;s already there.</span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg text-fd-muted-foreground">
            A local server with live reload for static sites, PHP and JavaScript dev servers. Run it from VS Code with{' '}
            <kbd className="rounded border border-fd-border bg-fd-card px-1.5 py-0.5 font-mono text-sm">Ctrl+Alt+L</kbd>
            , or from any terminal, script or AI agent with{' '}
            <code className="font-mono text-fd-foreground">live-server-se</code>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={links.marketplace}>Install for VS Code</a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/docs/cli">
                Command line docs <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 flex max-w-md items-center gap-2 rounded-lg border border-fd-border bg-fd-card/80 py-1 pl-3 pr-1 font-mono text-sm backdrop-blur">
            <span className="select-none text-fd-primary">$</span>
            <span className="truncate">{quick}</span>
            <CopyButton value={quick} className="ml-auto" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <LiveDemo />
        </Reveal>
      </div>
    </section>
  );
}
