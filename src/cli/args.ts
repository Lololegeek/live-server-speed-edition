export interface CliApiRoute {
  prefix: string;
  target: string;
  stripPrefix: boolean;
}

export interface CliArgs {
  root: string;
  port: number;
  host: string;
  lan: boolean;
  open: boolean;
  entry?: string;
  https: boolean;
  cert?: string;
  key?: string;
  spa: boolean;
  php: boolean;
  phpPath: string;
  proxy?: string;
  script?: string;
  upstream?: string;
  packageManager: string;
  headers: Record<string, string>;
  api: CliApiRoute[];
  inject: string[];
  console: boolean;
  ignored: string[];
  extensions: string[];
  debounce: number;
  polling: boolean;
  watch: boolean;
  logRequests: boolean;
  quiet: boolean;
  json: boolean;
  help: boolean;
  version: boolean;
  config?: string;
  noConfig: boolean;
  /** True when the folder to serve was given on the command line. */
  rootGiven: boolean;
}

export class ArgsError extends Error {}

export type Kind = "flag" | "value" | "list";
export interface Spec {
  key:
    | keyof CliArgs
    | "noOpen"
    | "noSpa"
    | "noWatch"
    | "header"
    | "apiStrip";
  kind: Kind;
}

export const OPTIONS: Record<string, Spec> = {
  "--port": { key: "port", kind: "value" },
  "-p": { key: "port", kind: "value" },
  "--host": { key: "host", kind: "value" },
  "--lan": { key: "lan", kind: "flag" },
  "--open": { key: "open", kind: "flag" },
  "-o": { key: "open", kind: "flag" },
  "--no-open": { key: "noOpen", kind: "flag" },
  "--entry": { key: "entry", kind: "value" },
  "-e": { key: "entry", kind: "value" },
  "--https": { key: "https", kind: "flag" },
  "--cert": { key: "cert", kind: "value" },
  "--key": { key: "key", kind: "value" },
  "--no-spa": { key: "noSpa", kind: "flag" },
  "--php": { key: "php", kind: "flag" },
  "--php-path": { key: "phpPath", kind: "value" },
  "--proxy": { key: "proxy", kind: "value" },
  "--script": { key: "script", kind: "value" },
  "--upstream": { key: "upstream", kind: "value" },
  "--pm": { key: "packageManager", kind: "value" },
  "--header": { key: "header", kind: "list" },
  "--api": { key: "api", kind: "list" },
  "--api-strip": { key: "apiStrip", kind: "list" },
  "--inject": { key: "inject", kind: "list" },
  "--console": { key: "console", kind: "flag" },
  "--ignore": { key: "ignored", kind: "list" },
  "--ext": { key: "extensions", kind: "list" },
  "--debounce": { key: "debounce", kind: "value" },
  "--poll": { key: "polling", kind: "flag" },
  "--no-watch": { key: "noWatch", kind: "flag" },
  "--log-requests": { key: "logRequests", kind: "flag" },
  "--quiet": { key: "quiet", kind: "flag" },
  "-q": { key: "quiet", kind: "flag" },
  "--json": { key: "json", kind: "flag" },
  "--config": { key: "config", kind: "value" },
  "--no-config": { key: "noConfig", kind: "flag" },
  "--help": { key: "help", kind: "flag" },
  "-h": { key: "help", kind: "flag" },
  "--version": { key: "version", kind: "flag" },
  "-v": { key: "version", kind: "flag" },
};

export function defaults(): CliArgs {
  return {
    root: ".",
    port: 5500,
    host: "127.0.0.1",
    lan: false,
    open: true,
    https: false,
    spa: true,
    php: false,
    phpPath: "php",
    packageManager: "npm",
    headers: {},
    api: [],
    inject: [],
    console: false,
    ignored: [],
    extensions: [],
    debounce: 50,
    polling: false,
    watch: true,
    logRequests: false,
    quiet: false,
    json: false,
    help: false,
    version: false,
    noConfig: false,
    rootGiven: false,
  };
}

function integer(name: string, value: string, min: number, max: number) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || n < min || n > max)
    throw new ArgsError(
      `${name} must be a whole number from ${min} to ${max}.`,
    );
  return n;
}

function header(value: string): [string, string] {
  const at = value.indexOf(":");
  if (at < 1)
    throw new ArgsError(`--header expects "Name: value", got "${value}".`);
  return [value.slice(0, at).trim(), value.slice(at + 1).trim()];
}

function route(name: string, value: string, stripPrefix: boolean) {
  const at = value.indexOf("=");
  if (at < 1 || at === value.length - 1)
    throw new ArgsError(
      `${name} expects "/prefix=http://localhost:port", got "${value}".`,
    );
  return {
    prefix: value.slice(0, at).trim(),
    target: value.slice(at + 1).trim(),
    stripPrefix,
  };
}

function apply(args: CliArgs, spec: Spec, name: string, value?: string) {
  switch (spec.key) {
    case "noOpen":
      args.open = false;
      return;
    case "noSpa":
      args.spa = false;
      return;
    case "noWatch":
      args.watch = false;
      return;
    case "header": {
      const [k, v] = header(value!);
      args.headers[k] = v;
      return;
    }
    case "api":
    case "apiStrip":
      args.api.push(route(name, value!, spec.key === "apiStrip"));
      return;
    case "port":
      args.port = integer(name, value!, 0, 65535);
      return;
    case "debounce":
      args.debounce = integer(name, value!, 0, 10000);
      return;
    case "ignored":
    case "extensions":
    case "inject":
      args[spec.key].push(
        ...value!
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );
      return;
    default:
      (args as any)[spec.key] = spec.kind === "flag" ? true : value;
  }
}

/** Parses process.argv.slice(2). Accepts "--name value" and "--name=value". */
export function parseArgs(argv: string[]): CliArgs {
  const args = defaults();
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (!token.startsWith("-") || token === "-") {
      positional.push(token);
      continue;
    }
    const eq = token.indexOf("=");
    const name = eq > 0 ? token.slice(0, eq) : token;
    const inline = eq > 0 ? token.slice(eq + 1) : undefined;
    const spec = OPTIONS[name];
    if (!spec) throw new ArgsError(`Unknown option: ${name}.`);
    if (spec.kind === "flag") {
      if (inline !== undefined) throw new ArgsError(`${name} takes no value.`);
      apply(args, spec, name);
      continue;
    }
    let value = inline;
    const next = argv[i + 1];
    if (value === undefined && next !== undefined && !next.startsWith("-")) {
      value = next;
      i++;
    }
    if (value === undefined) throw new ArgsError(`${name} needs a value.`);
    apply(args, spec, name, value);
  }
  if (positional.length > 1)
    throw new ArgsError(
      `Only one folder can be served, got: ${positional.join(" ")}`,
    );
  if (positional[0]) {
    args.root = positional[0];
    args.rootGiven = true;
  }
  return args;
}
