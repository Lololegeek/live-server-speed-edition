'use client';
import NumberFlow from '@number-flow/react';
import { useInView } from 'react-intersection-observer';

const stats = [
  {
    value: 120,
    suffix: 'ms',
    label: 'from a saved file to the reload message, measured on Linux with default settings',
  },
  { value: 4, suffix: '', label: 'runtimes: static, PHP, package scripts and servers you already run' },
  { value: 11, suffix: '', label: 'interface languages in the VS Code extension' },
  { value: 0, suffix: '', label: 'runtimes downloaded behind your back' },
];

export function Stats() {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '-80px' });
  return (
    <div
      ref={ref}
      className="grid grid-cols-2 divide-fd-border overflow-hidden rounded-2xl border border-fd-border md:grid-cols-4 md:divide-x"
    >
      {stats.map((s) => (
        <div
          key={s.label}
          className="border-fd-border p-6 [&:nth-child(-n+2)]:border-b md:[&:nth-child(-n+2)]:border-b-0"
        >
          <div className="flex items-baseline gap-1 text-4xl font-semibold tracking-tight">
            <NumberFlow value={inView ? s.value : 0} />
            <span className="text-lg text-fd-muted-foreground">{s.suffix}</span>
          </div>
          <p className="mt-2 text-sm text-fd-muted-foreground">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
