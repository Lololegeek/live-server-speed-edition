'use client';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Label from '@radix-ui/react-label';
import { Check } from 'lucide-react';

export function CheckField({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox.Root
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
        className="flex size-4 items-center justify-center rounded border border-fd-border bg-fd-background data-[state=checked]:border-fd-primary data-[state=checked]:bg-fd-primary"
      >
        <Checkbox.Indicator>
          <Check className="size-3 text-fd-primary-foreground" strokeWidth={3} />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Label.Root htmlFor={id} className="font-mono text-xs">
        {label}
      </Label.Root>
    </div>
  );
}
