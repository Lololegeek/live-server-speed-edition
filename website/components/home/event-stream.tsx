'use client';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useInterval } from 'usehooks-ts';

const script = [
  { event: 'ready', url: 'http://127.0.0.1:42519/index.html', root: '/work/site', mode: 'static' },
  { event: 'log', message: 'Reload: index.html' },
  { event: 'log', message: 'Reload: css/app.css' },
  { event: 'log', message: 'GET /api/todos 404' },
  { event: 'log', message: 'Reload: js/main.js, js/store.js' },
  { event: 'stopped' },
];

function colour(value: unknown) {
  if (typeof value === 'string') return 'text-emerald-600 dark:text-emerald-300';
  return 'text-fd-foreground';
}

function Line({ data }: { data: Record<string, unknown> }) {
  const entries = Object.entries(data);
  return (
    <span>
      {'{'}
      {entries.map(([k, v], i) => (
        <span key={k}>
          <span className="text-sky-600 dark:text-sky-300">&quot;{k}&quot;</span>:
          <span className={k === 'event' ? 'font-semibold text-fd-primary' : colour(v)}>{JSON.stringify(v)}</span>
          {i < entries.length - 1 && ','}
        </span>
      ))}
      {'}'}
    </span>
  );
}

export function EventStream() {
  const { ref, inView } = useInView({ rootMargin: '-80px' });
  const [count, setCount] = useState(0);
  useInterval(() => setCount((c) => (c >= script.length + 2 ? 0 : c + 1)), inView ? 1100 : null);
  useEffect(() => {
    if (inView && count === 0) setCount(1);
  }, [inView, count]);

  const start = new Date('2026-12-12T09:28:18Z').getTime();
  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-fd-border bg-fd-card">
      <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2 font-mono text-xs text-fd-muted-foreground">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-fd-primary/60" />
          <span className="relative inline-flex size-2 rounded-full bg-fd-primary" />
        </span>
        stdout · live-server-se ./site --port 0 --no-open --json
      </div>
      <ScrollArea.Root className="h-64">
        <ScrollArea.Viewport className="size-full p-4">
          <ul className="space-y-1.5 font-mono text-xs leading-relaxed">
            <AnimatePresence initial={false}>
              {script.slice(0, Math.min(count, script.length)).map((e, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="break-all"
                >
                  <Line
                    data={{
                      event: e.event,
                      time: new Date(start + i * 2600).toISOString(),
                      ...Object.fromEntries(Object.entries(e).filter(([k]) => k !== 'event')),
                    }}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical" className="flex w-2 touch-none p-0.5">
          <ScrollArea.Thumb className="relative flex-1 rounded-full bg-fd-border" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </div>
  );
}
