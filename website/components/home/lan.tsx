'use client';
import * as Dialog from '@radix-ui/react-dialog';
import * as HoverCard from '@radix-ui/react-hover-card';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { Lock, Play, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { asset, links } from '@/lib/shared';

function GifDialog({ src, title, label }: { src: string; title: string; label: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="secondary" size="sm">
          <Play className="size-3.5" /> {label}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,960px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-2xl data-[state=open]:animate-in data-[state=open]:zoom-in-95">
          <VisuallyHidden.Root>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>Screen recording of the VS Code extension.</Dialog.Description>
          </VisuallyHidden.Root>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(src)} alt={title} className="w-full" />
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
          >
            <X className="size-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Lan() {
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-fd-border bg-fd-card p-6">
        <div className="rounded-xl bg-white p-3">
          <QRCodeSVG value={links.site} size={148} level="M" marginSize={0} fgColor="#121a24" />
        </div>
        <p className="max-w-40 text-center text-xs text-fd-muted-foreground">Scan to open these docs on your phone</p>
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-fd-border bg-fd-card p-6">
        <ul className="space-y-4 text-sm">
          <li className="flex gap-3">
            <Lock className="mt-0.5 size-4 shrink-0 text-fd-primary" />
            <span>
              <code className="font-mono">--lan</code> listens on your network and prints a{' '}
              <HoverCard.Root openDelay={100}>
                <HoverCard.Trigger asChild>
                  <span className="cursor-help font-medium underline decoration-fd-primary decoration-dotted underline-offset-4">
                    private URL
                  </span>
                </HoverCard.Trigger>
                <HoverCard.Portal>
                  <HoverCard.Content
                    sideOffset={8}
                    className="z-50 w-80 rounded-xl border border-fd-border bg-fd-popover p-4 font-mono text-xs shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0"
                  >
                    <p className="mb-2 break-all text-fd-foreground">
                      http://192.168.1.20:5500/?__live_server_token=9f3c…
                    </p>
                    <p className="font-sans text-fd-muted-foreground">
                      The random token is swapped for an HttpOnly cookie on first visit, then removed from the address
                      bar. It changes every time the server restarts.
                    </p>
                    <HoverCard.Arrow className="fill-fd-border" />
                  </HoverCard.Content>
                </HoverCard.Portal>
              </HoverCard.Root>
              . In VS Code the QR button draws it offline.
            </span>
          </li>
          <li className="flex gap-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fd-primary" />
            <span>
              Other devices without the token get a 401, WebSockets included. Hidden files, node_modules, vendor and
              symlink escapes are always refused.
            </span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <GifDialog src="/instantreload.gif" title="Instant reload in VS Code" label="Watch instant reload" />
          <GifDialog src="/setup.gif" title="Setting up a server in VS Code" label="Watch the setup" />
        </div>
      </div>
    </div>
  );
}
