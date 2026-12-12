'use client';
import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';

const faq = [
  {
    q: 'Is the command line a separate tool?',
    a: 'No. live-server-se runs the same server modules as the extension, so routing, reload and the security rules match. It also ships inside the extension as a single dist/cli.js file.',
  },
  {
    q: 'npx or a global install?',
    a: 'A global install (npm install -g live-server-se). It starts at once, works from any folder and only changes version when you install again. npx downloads the package to a cache, asks before its first run and starts more slowly; use npx --yes live-server-se for a one-off or in CI.',
  },
  {
    q: 'Can it install the VS Code extension?',
    a: 'Yes. live-server-se install-extension runs code --install-extension for you. It finds VS Code, VS Code Insiders, Cursor or VSCodium even when their command is not on PATH, and --vsix installs a downloaded file.',
  },
  {
    q: 'Does it compile TypeScript, JSX, Vue or Svelte?',
    a: 'No. Static mode serves files as they are. Use --script to run your own dev server (Vite, Next, Nuxt…) and Live Server SE forwards its HMR.',
  },
  {
    q: 'Can my AI agent use it?',
    a: 'Yes. Run live-server-se --port 0 --no-open --json, read the url from the first ready line, and send SIGTERM when done. Nothing opens on your desktop.',
  },
  {
    q: 'Do I need PHP installed?',
    a: 'Only for --php or the PHP runtime. Nothing is downloaded for you; point --php-path or liveServerSpeed.phpPath at your PHP binary if it is not on PATH.',
  },
  {
    q: 'Is it safe to use on café Wi-Fi?',
    a: 'Localhost is the default. With --lan, every device needs the private URL, and you can add --https. Treat the private URL like a password.',
  },
  {
    q: 'Does it edit my files?',
    a: 'Never. Unsaved changes in VS Code are served from memory or from a temporary copy of the project that is deleted when the server stops.',
  },
];

export function Faq() {
  return (
    <Accordion.Root
      type="single"
      collapsible
      className="divide-y divide-fd-border rounded-2xl border border-fd-border bg-fd-card"
    >
      {faq.map((item) => (
        <Accordion.Item key={item.q} value={item.q}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium">
              {item.q}
              <Plus className="size-4 shrink-0 text-fd-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden text-fd-muted-foreground data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0">
            <p className="px-5 pb-5">{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
