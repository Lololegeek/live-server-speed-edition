'use client';
import * as Switch from '@radix-ui/react-switch';
import { FieldLabel } from './field-label';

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
