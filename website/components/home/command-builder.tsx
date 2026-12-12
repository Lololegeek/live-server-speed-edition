'use client';
import * as Collapsible from '@radix-ui/react-collapsible';
import * as Popover from '@radix-ui/react-popover';
import * as Select from '@radix-ui/react-select';
import * as Separator from '@radix-ui/react-separator';
import * as Slider from '@radix-ui/react-slider';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Check, ChevronDown, ChevronsUpDown, HelpCircle, RotateCcw, Smartphone } from 'lucide-react';
import type { ReactNode } from 'react';
import { CheckField } from '@/components/ui/check-field';
import { FieldLabel } from '@/components/ui/field-label';
import { SwitchField } from '@/components/ui/switch-field';
import { TextField } from '@/components/ui/text-field';
import { CopyButton } from '@/components/ui/copy-button';
import { Button } from '@/components/ui/button';
import { buildCommand, type PackageManager, type Runtime, validate } from '@/lib/command';
import { useCommand } from '@/lib/command-store';

const runtimeLabels: Record<Runtime, string> = { static: 'Static', php: 'PHP', script: 'Dev script', proxy: 'Attach' };

const presets = [
  { label: 'AI agent', icon: Bot, values: { anyPort: true, open: false, json: true, quiet: true } },
  { label: 'Phone test', icon: Smartphone, values: { lan: true } },
];

function Token({ part }: { part: string }) {
  if (part === 'live-server-se') return <span className="text-fd-primary">{part}</span>;
  if (part.startsWith('--')) return <span className="text-sky-500 dark:text-sky-300">{part}</span>;
  return <span>{part}</span>;
}

export function CommandBuilder({ help }: { help: ReactNode }) {
  const s = useCommand();
  const errors = validate(s);
  const valid = Object.keys(errors).length === 0;
  const command = buildCommand(s);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5 rounded-2xl border border-fd-border bg-fd-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <Button key={p.label} variant="secondary" size="sm" onClick={() => s.preset(p.values)}>
              <p.icon className="size-3.5" /> {p.label}
            </Button>
          ))}
          <Button variant="ghost" size="sm" className="ml-auto" onClick={s.reset}>
            <RotateCcw className="size-3.5" /> Reset
          </Button>
        </div>

        <Separator.Root decorative className="h-px bg-fd-border" />

        <div className="space-y-2">
          <FieldLabel htmlFor="runtime">Runtime</FieldLabel>
          <ToggleGroup.Root
            id="runtime"
            type="single"
            value={s.runtime}
            onValueChange={(v) => v && s.set('runtime', v as Runtime)}
            className="grid grid-cols-4 rounded-lg border border-fd-border bg-fd-background p-1"
          >
            {(Object.keys(runtimeLabels) as Runtime[]).map((r) => (
              <ToggleGroup.Item
                key={r}
                value={r}
                className="rounded-md py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors data-[state=on]:bg-fd-accent data-[state=on]:text-fd-foreground"
              >
                {runtimeLabels[r]}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>

        <AnimatePresence initial={false}>
          {s.runtime === 'proxy' && (
            <motion.div
              key="proxy"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-2 overflow-hidden"
            >
              <FieldLabel htmlFor="proxy" hint="--proxy">
                Your server
              </FieldLabel>
              <TextField id="proxy" value={s.proxy} onChange={(v) => s.set('proxy', v)} error={errors.proxy} />
            </motion.div>
          )}
          {s.runtime === 'script' && (
            <motion.div
              key="script"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="grid grid-cols-[1fr_1fr_auto] gap-2 overflow-hidden"
            >
              <div className="space-y-2">
                <FieldLabel htmlFor="script" hint="--script">
                  Script
                </FieldLabel>
                <TextField id="script" value={s.script} onChange={(v) => s.set('script', v)} error={errors.script} />
              </div>
              <div className="space-y-2">
                <FieldLabel htmlFor="upstream" hint="--upstream">
                  Listens on
                </FieldLabel>
                <TextField
                  id="upstream"
                  value={s.upstream}
                  onChange={(v) => s.set('upstream', v)}
                  error={errors.upstream}
                />
              </div>
              <div className="space-y-2">
                <FieldLabel htmlFor="pm" hint="--pm">
                  With
                </FieldLabel>
                <Select.Root value={s.pm} onValueChange={(v) => s.set('pm', v as PackageManager)}>
                  <Select.Trigger
                    id="pm"
                    className="inline-flex h-9 w-24 items-center justify-between rounded-lg border border-fd-border bg-fd-background px-3 font-mono text-sm"
                  >
                    <Select.Value />
                    <Select.Icon>
                      <ChevronsUpDown className="size-3.5 text-fd-muted-foreground" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content
                      position="popper"
                      sideOffset={4}
                      className="z-50 min-w-24 rounded-lg border border-fd-border bg-fd-popover p-1 shadow-xl"
                    >
                      <Select.Viewport>
                        {(['npm', 'pnpm', 'yarn', 'bun'] as const).map((pm) => (
                          <Select.Item
                            key={pm}
                            value={pm}
                            className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 font-mono text-sm outline-none data-[highlighted]:bg-fd-accent"
                          >
                            <Select.ItemText>{pm}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="size-3.5 text-fd-primary" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-[1fr_auto] items-end gap-3">
          <div className="space-y-2">
            <FieldLabel htmlFor="folder" hint="[folder]">
              Folder
            </FieldLabel>
            <TextField id="folder" value={s.folder} onChange={(v) => s.set('folder', v)} placeholder="." />
          </div>
          <div className="w-32 space-y-2">
            <FieldLabel htmlFor="port" hint="--port">
              Port
            </FieldLabel>
            <TextField
              id="port"
              value={s.anyPort ? 'any' : s.port}
              disabled={s.anyPort}
              onChange={(v) => s.set('port', v)}
              error={errors.port}
            />
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <SwitchField
            id="anyPort"
            label="Any free port"
            flag="--port 0"
            checked={s.anyPort}
            onChange={(v) => s.set('anyPort', v)}
          />
          <SwitchField
            id="open"
            label="Open browser"
            flag="--no-open when off"
            checked={s.open}
            onChange={(v) => s.set('open', v)}
          />
          <SwitchField id="lan" label="Local network" flag="--lan" checked={s.lan} onChange={(v) => s.set('lan', v)} />
          <SwitchField id="https" label="HTTPS" flag="--https" checked={s.https} onChange={(v) => s.set('https', v)} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="debounce" hint="--debounce">
              Debounce
            </FieldLabel>
            <span className="font-mono text-xs tabular-nums text-fd-muted-foreground">{s.debounce} ms</span>
          </div>
          <Slider.Root
            id="debounce"
            min={0}
            max={1000}
            step={10}
            value={[s.debounce]}
            onValueChange={([v]) => s.set('debounce', v)}
            className="relative flex h-5 touch-none select-none items-center"
          >
            <Slider.Track className="relative h-1 grow rounded-full bg-fd-muted">
              <Slider.Range className="absolute h-full rounded-full bg-fd-primary" />
            </Slider.Track>
            <Slider.Thumb
              aria-label="Debounce"
              className="block size-4 rounded-full border-2 border-fd-primary bg-fd-background shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
            />
          </Slider.Root>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <CheckField id="json" label="--json" checked={s.json} onChange={(v) => s.set('json', v)} />
          <CheckField id="quiet" label="--quiet" checked={s.quiet} onChange={(v) => s.set('quiet', v)} />
          <CheckField id="nospa" label="--no-spa" checked={!s.spa} onChange={(v) => s.set('spa', !v)} />
          <CheckField id="poll" label="--poll" checked={s.poll} onChange={(v) => s.set('poll', v)} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="sticky top-20 rounded-2xl border border-fd-border bg-fd-card">
          <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2 text-xs text-fd-muted-foreground">
            <span className="font-mono">your command</span>
            <Popover.Root>
              <Popover.Trigger aria-label="How to run it" className="text-fd-muted-foreground hover:text-fd-foreground">
                <HelpCircle className="size-3.5" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  sideOffset={6}
                  className="z-50 w-72 rounded-xl border border-fd-border bg-fd-popover p-4 text-sm shadow-xl"
                >
                  Run it from the folder you want to serve. Without <code className="font-mono">npm link</code>, replace{' '}
                  <code className="font-mono">live-server-se</code> with{' '}
                  <code className="font-mono">node dist/cli.js</code>.
                  <Popover.Arrow className="fill-fd-border" />
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            <span className={`ml-auto inline-flex items-center gap-1.5 ${valid ? 'text-emerald-500' : 'text-red-500'}`}>
              <span className={`size-1.5 rounded-full ${valid ? 'bg-emerald-500' : 'bg-red-500'}`} />
              {valid ? 'valid' : 'fix the fields'}
            </span>
          </div>
          <div className="flex items-start gap-2 p-4">
            <code className="flex-1 font-mono text-sm leading-relaxed break-all">
              <span className="select-none text-fd-muted-foreground">$ </span>
              {command.split(' ').map((part, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  <Token part={part} />
                </span>
              ))}
            </code>
            <CopyButton value={command} label="Copy command" />
          </div>
        </div>
        <Collapsible.Root className="rounded-2xl border border-fd-border bg-fd-card">
          <Collapsible.Trigger className="group flex w-full items-center justify-between px-4 py-3 text-sm font-medium">
            Full <code className="mx-1 font-mono">--help</code> output
            <ChevronDown className="ml-auto size-4 transition-transform group-data-[state=open]:rotate-180" />
          </Collapsible.Trigger>
          <Collapsible.Content className="overflow-hidden border-t border-fd-border data-[state=open]:animate-in data-[state=open]:fade-in-0">
            {help}
          </Collapsible.Content>
        </Collapsible.Root>
      </div>
    </div>
  );
}
