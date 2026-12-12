'use client';
import NumberFlow from '@number-flow/react';
import * as Progress from '@radix-ui/react-progress';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';

const swatches = [
  { name: 'orange', value: '#f16529' },
  { name: 'teal', value: '#14b8a6' },
  { name: 'violet', value: '#8b5cf6' },
  { name: 'lime', value: '#84cc16' },
];

interface LogLine {
  id: number;
  time: string;
  file: string;
}

/**
 * A small simulation of the edit → reload loop. The real server watches files,
 * waits for the debounce (50 ms by default) and pushes a reload over a WebSocket.
 */
export function LiveDemo() {
  const [title, setTitle] = useState('Hello from my site');
  const [color, setColor] = useState(swatches[0].value);
  const [debounced] = useDebounceValue({ title, color }, 50);
  const [shown, setShown] = useState(debounced);
  const [progress, setProgress] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const editedAt = useRef<number>(0);
  const lastFile = useRef('index.html');
  const counter = useRef(0);

  const edit = (file: string) => {
    editedAt.current = performance.now();
    lastFile.current = file;
    setProgress(15);
  };

  useEffect(() => {
    if (debounced.title === shown.title && debounced.color === shown.color) return;
    setProgress(70);
    const t = setTimeout(() => {
      setShown(debounced);
      setProgress(100);
      setElapsed(Math.round(performance.now() - editedAt.current));
      const id = ++counter.current;
      setLog((l) => [
        ...l.slice(-3),
        { id, time: new Date().toLocaleTimeString([], { hour12: false }), file: lastFile.current },
      ]);
    }, 40);
    return () => clearTimeout(t);
  }, [debounced, shown]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-[0_30px_80px_-30px_var(--brand-glow)]">
      <div className="grid md:grid-cols-2">
        {/* Editor */}
        <div className="border-b border-fd-border md:border-b-0 md:border-r">
          <div className="flex items-center gap-2 border-b border-fd-border px-3 py-2 font-mono text-xs text-fd-muted-foreground">
            <span className="rounded bg-fd-accent px-2 py-0.5 text-fd-foreground">index.html</span>
            <span className="px-2 py-0.5">style.css</span>
            <span className="ml-auto text-[10px] uppercase tracking-widest">editor</span>
          </div>
          <div className="space-y-4 p-4 font-mono text-[13px]">
            <label className="block">
              <span className="text-fd-muted-foreground">&lt;h1&gt;</span>
              <input
                value={title}
                maxLength={40}
                onChange={(e) => {
                  edit('index.html');
                  setTitle(e.target.value);
                }}
                className="my-1 block w-full rounded-md border border-fd-border bg-fd-background px-2 py-1.5 text-fd-foreground outline-none focus:border-fd-primary"
                aria-label="Heading text"
              />
              <span className="text-fd-muted-foreground">&lt;/h1&gt;</span>
            </label>
            <div>
              <span className="text-fd-muted-foreground">h1 {'{'} color: </span>
              <ToggleGroup.Root
                type="single"
                value={color}
                onValueChange={(v) => {
                  if (!v) return;
                  edit('style.css');
                  setColor(v);
                }}
                aria-label="Heading colour"
                className="mt-2 flex gap-2"
              >
                {swatches.map((s) => (
                  <ToggleGroup.Item
                    key={s.value}
                    value={s.value}
                    aria-label={s.name}
                    className="size-7 rounded-md border-2 border-transparent ring-offset-2 ring-offset-fd-card transition data-[state=on]:ring-2 data-[state=on]:ring-fd-foreground"
                    style={{ background: s.value }}
                  />
                ))}
              </ToggleGroup.Root>
              <span className="text-fd-muted-foreground">{'}'}</span>
            </div>
          </div>
        </div>
        {/* Browser */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-fd-border px-3 py-2">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
            </div>
            <div className="flex flex-1 items-center gap-2 rounded-md bg-fd-background px-2 py-1 font-mono text-[11px] text-fd-muted-foreground">
              <RotateCw className={progress < 100 ? 'size-3 animate-spin' : 'size-3'} />
              127.0.0.1:5500/index.html
            </div>
          </div>
          <Progress.Root value={progress} className="relative h-0.5 overflow-hidden bg-transparent">
            <Progress.Indicator
              className="h-full bg-fd-primary transition-transform duration-150"
              style={{ transform: `translateX(-${100 - progress}%)`, opacity: progress === 100 ? 0 : 1 }}
            />
          </Progress.Root>
          <div className="relative flex min-h-44 flex-1 items-center justify-center bg-white p-6 text-center">
            <AnimatePresence mode="wait">
              <motion.h1
                key={shown.title + shown.color}
                initial={{ opacity: 0.4, filter: 'blur(4px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.18 }}
                className="text-2xl font-bold tracking-tight break-words"
                style={{ color: shown.color, fontFamily: 'Georgia, serif' }}
              >
                {shown.title || ' '}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>
      </div>
      {/* Terminal */}
      <div className="border-t border-fd-border bg-fd-background/60 px-4 py-3 font-mono text-xs">
        <div className="mb-1 flex items-center justify-between text-fd-muted-foreground">
          <span>$ live-server-se . --no-open</span>
          <span className="flex items-center gap-1">
            last reload
            <NumberFlow value={elapsed} className="tabular-nums text-fd-foreground" />
            ms
          </span>
        </div>
        <ul className="h-[4.5rem] overflow-hidden text-fd-muted-foreground">
          <AnimatePresence initial={false}>
            {log.length === 0 && <li>Type in the editor to trigger a reload…</li>}
            {log.map((l) => (
              <motion.li key={l.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <span className="text-fd-muted-foreground/60">{l.time}</span>{' '}
                <span className="text-fd-primary">Reload:</span> {l.file}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
