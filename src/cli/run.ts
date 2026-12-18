import { parseArgs, ArgsError } from "./args";
import { USAGE } from "./help";
import { launchSpec, runtimeOptions } from "./spec";
import { mediaFolder, version } from "./packageInfo";
import { Reporter, textReporter, jsonReporter } from "./reporter";
import { openBrowser } from "./browser";
import { launch } from "../runtime/launch";
import { entryUrl } from "../core/paths";
import { Running } from "../core/types";
import { installExtension } from "./extension/command";
import { findConfig } from "./configFile";
import { initCommand } from "./init";

export interface Started {
  url: string;
  server: Running;
  reporter: Reporter;
}

function friendly(error: unknown): string {
  const e = error as NodeJS.ErrnoException;
  if (e?.code === "EADDRINUSE")
    return "That port is already in use. Pick another with --port, or --port 0 for any free port.";
  if (e?.code === "EACCES")
    return "Permission denied for that port. Use a port above 1024.";
  return e?.message || String(error);
}

/**
 * Starts the server for the given arguments. Returns undefined when the run
 * only printed help or the version, or ran init or install-extension, and throws
 * after reporting any error.
 */
export async function run(
  argv: string[],
  cwd = process.cwd(),
): Promise<Started | undefined> {
  let reporter: Reporter = textReporter(false);
  try {
    if (argv[0] === "install-extension") {
      process.exitCode = await installExtension(argv.slice(1));
      return undefined;
    }
    if (argv[0] === "init") {
      process.exitCode = initCommand(argv.slice(1), cwd, (t) =>
        process.stdout.write(t),
      );
      return undefined;
    }
    let args = parseArgs(argv);
    reporter = args.json ? jsonReporter(args.quiet) : textReporter(args.quiet);
    const config =
      args.help || args.version
        ? undefined
        : findConfig(args.config, args.noConfig, cwd);
    if (config) {
      args = parseArgs([...config.argv, ...argv]);
      if (config.root && !args.rootGiven) args.root = config.root;
    }
    reporter = args.json ? jsonReporter(args.quiet) : textReporter(args.quiet);
    if (config) reporter.log("Using config " + config.file);
    if (args.help) {
      process.stdout.write(USAGE);
      return undefined;
    }
    if (args.version) {
      process.stdout.write(version() + "\n");
      return undefined;
    }
    const spec = launchSpec(args, cwd);
    const log = (m: string) => reporter.log(m);
    const options = runtimeOptions(args, mediaFolder(), log, spec.root);
    if (args.console)
      options.onConsole = (level, message) => reporter.console(level, message);
    const server = await launch(spec, options);
    const url = spec.entry ? entryUrl(server.url, spec.entry) : server.url;
    reporter.ready({ url, root: spec.root, mode: spec.mode });
    if (args.open) openBrowser(url, log);
    return { url, server, reporter };
  } catch (error) {
    const message = friendly(error);
    reporter.error(
      error instanceof ArgsError && !message.includes("--help")
        ? message + " Run live-server-se --help for usage."
        : message,
    );
    throw error;
  }
}
