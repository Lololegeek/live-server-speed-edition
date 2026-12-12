'use client';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Tabs from '@radix-ui/react-tabs';
import { Check, ChevronDown, Monitor } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';

const systems = [
  { id: 'unix', label: 'macOS and Linux' },
  { id: 'windows', label: 'Windows (PowerShell)' },
] as const;
type System = (typeof systems)[number]['id'];

const tab =
  'rounded-md px-3 py-1.5 text-sm text-fd-muted-foreground transition-colors data-[state=active]:bg-fd-secondary data-[state=active]:text-fd-foreground';

export function Install({ blocks }: { blocks: Record<'npm' | 'unix' | 'windows' | 'clone', ReactNode> }) {
  const [system, setSystem] = useState<System>('unix');
  const current = systems.find((s) => s.id === system)!;
  return (
    <Tabs.Root defaultValue="npm" className="rounded-2xl border border-fd-border bg-fd-card p-4 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs.List aria-label="Install the command" className="flex gap-1 rounded-lg border border-fd-border p-1">
          <Tabs.Trigger value="npm" className={tab}>
            From npm
          </Tabs.Trigger>
          <Tabs.Trigger value="extension" className={tab}>
            From the extension
          </Tabs.Trigger>
          <Tabs.Trigger value="clone" className={tab}>
            From a clone
          </Tabs.Trigger>
        </Tabs.List>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Monitor className="size-3.5" /> {current.label} <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-48 rounded-lg border border-fd-border bg-fd-popover p-1 shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <DropdownMenu.Label className="px-2 py-1.5 text-xs text-fd-muted-foreground">
                Your system
              </DropdownMenu.Label>
              <DropdownMenu.RadioGroup value={system} onValueChange={(v) => setSystem(v as System)}>
                {systems.map((s) => (
                  <DropdownMenu.RadioItem
                    key={s.id}
                    value={s.id}
                    className="relative flex cursor-default select-none items-center rounded-md py-1.5 pl-7 pr-2 text-sm outline-none data-[highlighted]:bg-fd-accent"
                  >
                    <DropdownMenu.ItemIndicator className="absolute left-2">
                      <Check className="size-3.5 text-fd-primary" />
                    </DropdownMenu.ItemIndicator>
                    {s.label}
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <Tabs.Content value="npm" className="space-y-3">
        <p className="text-sm text-fd-muted-foreground">
          <strong className="font-medium text-fd-foreground">Recommended: install it globally.</strong> The command
          starts at once from any folder and stays on the version you chose until you install again. npx downloads the
          package to npm&apos;s cache and asks before its first run, so keep it for a quick try, with{' '}
          <code className="font-mono text-fd-foreground">--yes</code> in scripts. Node.js 18 or newer, no dependencies.
        </p>
        {blocks.npm}
      </Tabs.Content>
      <Tabs.Content value="extension" className="space-y-3">
        <p className="text-sm text-fd-muted-foreground">
          The extension carries a self-contained <code className="font-mono text-fd-foreground">dist/cli.js</code>.
          Node.js 18 or newer is all it needs. Add an alias once and the folder version follows your install.
        </p>
        {blocks[system]}
      </Tabs.Content>
      <Tabs.Content value="clone" className="space-y-3">
        <p className="text-sm text-fd-muted-foreground">
          Build it yourself and <code className="font-mono text-fd-foreground">npm link</code> puts{' '}
          <code className="font-mono text-fd-foreground">live-server-se</code> on your PATH.
        </p>
        {blocks.clone}
      </Tabs.Content>
    </Tabs.Root>
  );
}
