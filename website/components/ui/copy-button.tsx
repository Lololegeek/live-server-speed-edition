'use client';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCopyToClipboard } from 'usehooks-ts';
import { cn } from '@/lib/cn';
import { Tooltip } from './tooltip';

export function CopyButton({
  value,
  label = 'Copy',
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [, copy] = useCopyToClipboard();
  const [done, setDone] = useState(false);
  return (
    <Tooltip content={done ? 'Copied' : label}>
      <button
        type="button"
        aria-label={label}
        className={cn(
          'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground',
          className,
        )}
        onClick={async () => {
          if (await copy(value)) {
            setDone(true);
            toast.success('Copied to clipboard', { description: value.length > 60 ? value.slice(0, 60) + '…' : value });
            setTimeout(() => setDone(false), 1500);
          }
        }}
      >
        {done ? <Check className="size-4 text-fd-primary" /> : <Copy className="size-4" />}
      </button>
    </Tooltip>
  );
}
