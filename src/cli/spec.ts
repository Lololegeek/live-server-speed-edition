import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { CliArgs, ArgsError } from "./args";
import { Launch, Mode, Logger } from "../core/types";
import { RuntimeOptions } from "../runtime/launch";
import { inside } from "../core/paths";
import { localTarget } from "../core/network";
import { validateHeaders } from "../core/headers";
import { certificate } from "../server/tls";
import { apiRoutes } from "../server/apiRoutes";

function mode(args: CliArgs): Mode {
  const chosen = [
    args.script && "--script",
    args.proxy && "--proxy",
    args.php && "--php",
  ].filter(Boolean);
  if (chosen.length > 1)
    throw new ArgsError(`Choose one runtime, not ${chosen.join(" and ")}.`);
  if (args.script) {
    if (!args.upstream)
      throw new ArgsError(
        "--script needs --upstream, the URL the script serves.",
      );
    return "framework";
  }
  if (args.upstream)
    throw new ArgsError("--upstream is only used with --script.");
  if (args.proxy) return "external";
  return args.php ? "php" : "static";
}

function folder(value: string, cwd: string): string {
  const root = path.resolve(cwd, value);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory())
    throw new ArgsError("Folder does not exist: " + root);
  return root;
}

function entry(args: CliArgs, root: string, m: Mode): string {
  let file = args.entry;
  if (file === undefined) {
    const index = m === "php" ? "index.php" : "index.html";
    file = fs.existsSync(path.join(root, index)) ? index : "";
  }
  if (file && !inside(root, path.resolve(root, file)))
    throw new ArgsError("--entry must be inside the served folder.");
  return file.split(path.sep).join("/");
}

/** Turns command line arguments into the same launch description the extension uses. */
export function launchSpec(args: CliArgs, cwd = process.cwd()): Launch {
  const m = mode(args);
  const root = folder(args.root, cwd);
  if (args.proxy) localTarget(args.proxy);
  if (args.upstream) localTarget(args.upstream);
  return {
    workspace: root,
    root,
    entry: entry(args, root, m),
    mode: m,
    port: args.port,
    host: args.lan ? "0.0.0.0" : args.host,
    https: args.https,
    preview: "browser",
    script: args.script,
    upstream: args.proxy || args.upstream,
    instant: false,
  };
}

export function certStorage(): string {
  return path.join(os.homedir(), ".live-server-se", "certs");
}

function routes(args: CliArgs) {
  for (const r of args.api) {
    try {
      apiRoutes([r]);
    } catch (error) {
      throw new ArgsError(
        `Invalid API route ${r.prefix}=${r.target}: ${(error as Error).message}`,
      );
    }
  }
  return args.api.map((r) => ({ ...r }));
}

function injected(args: CliArgs, root: string): string[] {
  const real = fs.realpathSync(root);
  return args.inject.map((file) => {
    const target = path.resolve(root, file);
    if (!/\.(css|js)$/i.test(target))
      throw new ArgsError(`--inject only takes .css or .js files: ${file}`);
    if (!fs.existsSync(target) || !fs.statSync(target).isFile())
      throw new ArgsError(`--inject file does not exist: ${target}`);
    if (!inside(real, fs.realpathSync(target)))
      throw new ArgsError(`--inject files must be inside the served folder: ${file}`);
    return target;
  });
}

export function runtimeOptions(
  args: CliArgs,
  media: string,
  log: Logger,
  root = path.resolve(args.root),
): RuntimeOptions {
  if (Boolean(args.cert) !== Boolean(args.key))
    throw new ArgsError("--cert and --key must be used together.");
  if ((args.cert || args.key) && !args.https)
    throw new ArgsError("--cert and --key need --https.");
  return {
    media,
    log,
    protectLAN: true,
    browserConsole: args.console,
    apiProxy: routes(args),
    injectedFiles: injected(args, root),
    php: args.phpPath,
    packageManager: args.packageManager,
    spa: args.spa,
    debounce: args.debounce,
    polling: args.polling,
    ignored: args.ignored,
    extensions: args.extensions,
    headers: validateHeaders(args.headers),
    requestLogging: args.logRequests,
    watchFiles: args.watch,
    nativeHmr: true,
    tls: args.https
      ? certificate(certStorage(), args.cert, args.key)
      : undefined,
  };
}
