'use client';
import {
  SiAngular,
  SiAstro,
  SiBun,
  SiCss,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNpm,
  SiNuxt,
  SiPhp,
  SiPnpm,
  SiPreact,
  SiQwik,
  SiReact,
  SiReactrouter,
  SiSolid,
  SiSvelte,
  SiTypescript,
  SiVite,
  SiVuedotjs,
  SiYarn,
} from '@icons-pack/react-simple-icons';
import Marquee from 'react-fast-marquee';

const tools = [
  [SiHtml5, 'HTML'],
  [SiCss, 'CSS'],
  [SiJavascript, 'JavaScript'],
  [SiTypescript, 'TypeScript'],
  [SiPhp, 'PHP'],
  [SiVite, 'Vite'],
  [SiReact, 'React'],
  [SiVuedotjs, 'Vue'],
  [SiAngular, 'Angular'],
  [SiSvelte, 'Svelte'],
  [SiNextdotjs, 'Next.js'],
  [SiNuxt, 'Nuxt'],
  [SiAstro, 'Astro'],
  [SiSolid, 'Solid'],
  [SiPreact, 'Preact'],
  [SiReactrouter, 'React Router'],
  [SiQwik, 'Qwik'],
  [SiNpm, 'npm'],
  [SiPnpm, 'pnpm'],
  [SiYarn, 'Yarn'],
  [SiBun, 'Bun'],
] as const;

export function WorksWith() {
  return (
    <div className="border-y border-fd-border/60 bg-fd-card/40 py-5">
      <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-fd-muted-foreground">
        Detects and serves
      </p>
      <Marquee
        autoFill
        pauseOnHover
        speed={28}
        gradient={false}
        className="[mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"
      >
        {tools.map(([Icon, name]) => (
          <span
            key={name}
            className="mx-6 inline-flex items-center gap-2 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            <Icon className="size-4" />
            {name}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
