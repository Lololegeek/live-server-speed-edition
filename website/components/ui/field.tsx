'use client';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Label from '@radix-ui/react-label';
import * as Switch from '@radix-ui/react-switch';
import { Check } from 'lucide-react';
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

export function SwitchField({
  id,
  label,
  flag,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  flag: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-fd-border bg-fd-background/50 px-3 py-2">
      <FieldLabel htmlFor={id} hint={flag}>
        {label}
      </FieldLabel>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="relative h-5 w-9 shrink-0 rounded-full bg-fd-muted transition-colors data-[state=checked]:bg-fd-primary"
      >
        <Switch.Thumb className="block size-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[18px]" />
      </Switch.Root>
    </div>
  );
}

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

export function TextField({
  id,
  value,
  onChange,
  error,
  placeholder,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <input
        id={id}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border border-fd-border bg-fd-background px-3 font-mono text-sm outline-none transition-colors focus:border-fd-primary disabled:opacity-50 aria-[invalid=true]:border-red-500"
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
