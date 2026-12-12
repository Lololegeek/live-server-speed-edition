import { ArrowRight, Bot } from 'lucide-react';
import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';
import { CommandBuilder } from '@/components/home/command-builder';
import { EventStream } from '@/components/home/event-stream';
import { Faq } from '@/components/home/faq';
import { Hero } from '@/components/home/hero';
import { Install } from '@/components/home/install';
import { Lan } from '@/components/home/lan';
import { Reveal } from '@/components/home/reveal';
import { Runtimes } from '@/components/home/runtimes';
import { Section } from '@/components/home/section';
import { Stats } from '@/components/home/stats';
import { WorksWith } from '@/components/home/works-with';
import { Button } from '@/components/ui/button';
import { USAGE } from '@/lib/cli-usage';

const runtimeCode = {
  static: `live-server-se ./site
# http://127.0.0.1:5500/index.html`,
  php: `live-server-se . --php
live-server-se . --php --php-path /opt/php/bin/php`,
  script: `live-server-se . --script dev --upstream http://localhost:5173
live-server-se . --script start --pm pnpm --upstream http://localhost:3000`,
  proxy: `live-server-se ./src --proxy http://localhost:8000`,
};

const agentsMd = `## Previewing the site

Start the preview server in the background:

    live-server-se . --port 0 --no-open --json

Read the first line on stdout. Its "url" field is the page to load.
Edits reload the page by themselves. Stop the server with SIGTERM.`;

const agentCode = `import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const server = spawn('live-server-se', ['.', '--port', '0', '--no-open', '--json']);
for await (const line of createInterface({ input: server.stdout })) {
  const event = JSON.parse(line);
  if (event.event === 'ready') {
    console.log('preview at', event.url);
    break;
  }
}
// ... check the page, then
server.kill('SIGTERM');`;

const install = {
  npm: `npm install -g live-server-se       # recommended: once, then it is on your PATH
live-server-se --version
live-server-se install-extension    # optional: the VS Code extension too

npx --yes live-server-se --version  # or try it without installing`,
  unix: `# ~/.bashrc or ~/.zshrc
alias live-server-se='node "$(ls -d ~/.vscode/extensions/lololegeek.live-server-speed-edition-* | sort -V | tail -n 1)/dist/cli.js"'

live-server-se --version`,
  windows: `# notepad $PROFILE
function live-server-se {
  $ext = Get-ChildItem "$env:USERPROFILE\\.vscode\\extensions\\lololegeek.live-server-speed-edition-*" |
    Sort-Object Name | Select-Object -Last 1
  node (Join-Path $ext.FullName 'dist\\cli.js') @args
}

live-server-se --version`,
  clone: `git clone https://github.com/Lololegeek/live-server-speed-edition
cd live-server-speed-edition
npm ci
npm run bundle
npm link
live-server-se --version`,
};

export default async function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <WorksWith />

      <Section
        id="runtimes"
        index="01"
        kicker="Runtimes"
        title="One server in front of whatever you build."
        intro="Pick a runtime and Live Server SE handles the reload, the private port and the clean shutdown. The same four modes exist in VS Code and on the command line."
      >
        <Runtimes
          code={Object.fromEntries(
            await Promise.all(
              Object.entries(runtimeCode).map(async ([id, code]) => [
                id,
                <CodeBlock key={id} code={code} title="terminal" />,
              ]),
            ),
          )}
        />
      </Section>

      <Section
        id="cli"
        index="02"
        kicker="Command line"
        title={
          <>
            Build the command. <span className="text-fd-muted-foreground">Copy it. Done.</span>
          </>
        }
        intro="Every switch below maps to a real option of live-server-se. Invalid combinations are flagged the same way the CLI would refuse them."
      >
        <CommandBuilder help={<CodeBlock code={USAGE} lang="text" title="live-server-se --help" />} />
      </Section>

      <Section
        id="agents"
        index="03"
        kicker="AI agents"
        title="Made for agents that can't click a status bar."
        intro="With --json every event is one line on stdout. Ask for any free port, read the url, look at the page, send SIGTERM. No browser window pops up on your desktop."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <EventStream />
          </Reveal>
          <Reveal delay={0.1} className="space-y-4">
            <CodeBlock code={agentsMd} lang="md" title="AGENTS.md" />
            <CodeBlock code={agentCode} lang="ts" title="preview.ts" />
          </Reveal>
        </div>
        <Reveal className="mt-6">
          <Button asChild variant="secondary">
            <Link href="/docs/cli/ai-agents">
              <Bot className="size-4" /> Agent guide <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
      </Section>

      <Section
        id="lan"
        index="04"
        kicker="Phones and tablets"
        title="Test on the phone in your pocket, not the whole Wi-Fi."
        intro="LAN mode is opt-in and every device needs the private URL. Pair it with --https when a feature needs a secure context."
      >
        <Reveal>
          <Lan />
        </Reveal>
      </Section>

      <Section id="numbers" index="05" kicker="In numbers" title="Small, quick, and honest about it.">
        <Reveal>
          <Stats />
        </Reveal>
      </Section>

      <Section
        id="install"
        index="06"
        kicker="Install"
        title="Install it once. Run it from any folder."
        intro="live-server-se is on npm. A global install is the recommended way, npx is there for a quick try, and the extension carries its own copy."
      >
        <Reveal>
          <Install
            blocks={{
              npm: <CodeBlock code={install.npm} title="terminal" />,
              unix: <CodeBlock code={install.unix} title="shell" />,
              windows: <CodeBlock code={install.windows} lang="powershell" title="PowerShell" />,
              clone: <CodeBlock code={install.clone} title="terminal" />,
            }}
          />
        </Reveal>
      </Section>

      <Section id="faq" index="07" kicker="Questions" title="Before you ask.">
        <Reveal>
          <Faq />
        </Reveal>
      </Section>
    </main>
  );
}
