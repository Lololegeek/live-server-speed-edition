'use client';
import * as Label from '@radix-ui/react-label';
import type { ReactNode } from 'react';
import { Tooltip } from './tooltip';

export function FieldLabel({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: string }) {
  const label = (
    <Label.Root htmlFor={htmlFor} className="text-sm font-medium">
      {children}
    </Label.Root>
  );
  return hint ? (
    <Tooltip content={hint}>
      <span className="cursor-help underline decoration-fd-border decoration-dotted underline-offset-4">{label}</span>
    </Tooltip>
  ) : (
    label
  );
}
