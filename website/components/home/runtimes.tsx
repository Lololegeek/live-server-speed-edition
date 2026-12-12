'use client';
import * as Tabs from '@radix-ui/react-tabs';
import { FileCode2, Globe, Package, Server } from 'lucide-react';
import type { ReactNode } from 'react';

const runtimes = [
  {
    id: 'static',
    icon: Globe,
    name: 'Static',
    line: 'HTML, CSS, JS and built folders',
    text: 'Pages get a tiny reload script. Folders serve their index.html and unknown routes fall back to the root page, so client-side routers work.',
  },
  {
    id: 'php',
    icon: FileCode2,
    name: 'PHP',
    line: 'Your PHP, behind live reload',
    text: 'The PHP built-in server runs on a private port with a front-controller router. .inc and .phar files are never served as text.',
  },
  {
    id: 'script',
    icon: Package,
    name: 'Dev script',
    line: 'npm, pnpm, Yarn or Bun',
    text: 'Runs your package.json script, waits for it to answer, forwards WebSockets so Vite-style HMR keeps working, and stops the whole process tree on exit.',
  },
  {
    id: 'proxy',
    icon: Server,
    name: 'Attach',
    line: 'A server you already run',
    text: 'Every request goes to your localhost server and HTML responses get the reload script. Point the folder at your sources to watch them.',
  },
];

export function Runtimes({ code }: { code: Record<string, ReactNode> }) {
  return (
    <Tabs.Root defaultValue="static" orientation="vertical" className="grid gap-6 md:grid-cols-[280px_1fr]">
      <Tabs.List aria-label="Runtimes" className="flex gap-2 overflow-x-auto md:flex-col">
        {runtimes.map((r) => (
          <Tabs.Trigger
            key={r.id}
            value={r.id}
            className="group flex min-w-48 items-start gap-3 rounded-xl border border-transparent p-3 text-left transition-colors hover:bg-fd-accent/60 data-[state=active]:border-fd-border data-[state=active]:bg-fd-card"
          >
            <r.icon className="mt-0.5 size-4 shrink-0 text-fd-muted-foreground group-data-[state=active]:text-fd-primary" />
            <span>
              <span className="block font-medium">{r.name}</span>
              <span className="block text-xs text-fd-muted-foreground">{r.line}</span>
            </span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {runtimes.map((r) => (
        <Tabs.Content
          key={r.id}
          value={r.id}
          className="space-y-4 focus-visible:outline-none data-[state=active]:animate-in data-[state=active]:fade-in-0"
        >
          <p className="max-w-2xl text-fd-muted-foreground">{r.text}</p>
          {code[r.id]}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
