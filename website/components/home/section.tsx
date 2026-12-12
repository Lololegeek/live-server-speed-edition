import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Reveal } from './reveal';

export function Section({
  id,
  index,
  kicker,
  title,
  intro,
  children,
  className,
}: {
  id?: string;
  index: string;
  kicker: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn('mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20', className)}>
      <Reveal className="mb-10 max-w-2xl">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-fd-muted-foreground">
          <span className="text-fd-primary">{index}</span> / {kicker}
        </p>
        <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
        {intro && <p className="mt-4 text-pretty text-fd-muted-foreground">{intro}</p>}
      </Reveal>
      {children}
    </section>
  );
}
