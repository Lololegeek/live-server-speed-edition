import { z } from 'zod';

export type Runtime = 'static' | 'php' | 'proxy' | 'script';
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export interface CommandState {
  folder: string;
  port: string;
  anyPort: boolean;
  runtime: Runtime;
  proxy: string;
  script: string;
  upstream: string;
  pm: PackageManager;
  lan: boolean;
  https: boolean;
  open: boolean;
  json: boolean;
  quiet: boolean;
  spa: boolean;
  poll: boolean;
  debounce: number;
}

export const defaultCommand: CommandState = {
  folder: '.',
  port: '5500',
  anyPort: false,
  runtime: 'static',
  proxy: 'http://localhost:3000',
  script: 'dev',
  upstream: 'http://localhost:5173',
  pm: 'npm',
  lan: false,
  https: false,
  open: true,
  json: false,
  quiet: false,
  spa: true,
  poll: false,
  debounce: 50,
};

const localUrl = z
  .string()
  .url('Enter a full URL')
  .refine((v) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\/?$/.test(v), 'Must be a localhost URL');

/** Same rules the CLI enforces, so the builder never shows a command that would be refused. */
export const commandSchema = z.object({
  port: z
    .string()
    .regex(/^\d+$/, 'Whole number')
    .refine((v) => Number(v) <= 65535, '0 to 65535'),
  proxy: localUrl,
  upstream: localUrl,
  script: z.string().regex(/^[a-zA-Z0-9:_-]+$/, 'Letters, digits, : _ -'),
});

export type CommandErrors = Partial<Record<keyof z.infer<typeof commandSchema>, string>>;

export function validate(s: CommandState): CommandErrors {
  const errors: CommandErrors = {};
  const check = (key: keyof CommandErrors, value: string) => {
    const result = commandSchema.shape[key].safeParse(value);
    if (!result.success) errors[key] = result.error.issues[0]?.message;
  };
  if (!s.anyPort) check('port', s.port);
  if (s.runtime === 'proxy') check('proxy', s.proxy);
  if (s.runtime === 'script') {
    check('script', s.script);
    check('upstream', s.upstream);
  }
  return errors;
}

const quote = (v: string) => (/^[\w./:@-]+$/.test(v) ? v : `"${v.replace(/"/g, '\\"')}"`);

export function buildCommand(s: CommandState): string {
  const parts = ['live-server-se'];
  if (s.folder.trim() && s.folder.trim() !== '.') parts.push(quote(s.folder.trim()));
  else if (s.runtime !== 'static') parts.push('.');
  const port = s.anyPort ? '0' : s.port;
  if (port !== '5500') parts.push('--port', port);
  if (s.runtime === 'php') parts.push('--php');
  if (s.runtime === 'proxy') parts.push('--proxy', s.proxy);
  if (s.runtime === 'script') {
    parts.push('--script', s.script, '--upstream', s.upstream);
    if (s.pm !== 'npm') parts.push('--pm', s.pm);
  }
  if (s.lan) parts.push('--lan');
  if (s.https) parts.push('--https');
  if (!s.spa) parts.push('--no-spa');
  if (s.debounce !== 50) parts.push('--debounce', String(s.debounce));
  if (s.poll) parts.push('--poll');
  if (!s.open) parts.push('--no-open');
  if (s.json) parts.push('--json');
  if (s.quiet) parts.push('--quiet');
  return parts.join(' ');
}
