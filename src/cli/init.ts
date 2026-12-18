import * as fs from "fs";
import * as path from "path";
import { ArgsError, OPTIONS, parseArgs } from "./args";
import { CONFIG_FILE, readConfig } from "./configFile";

export const SCHEMA_URL =
  "https://raw.githubusercontent.com/Lololegeek/live-server-speed-edition/main/schemas/live-server-se.schema.json";

export const INIT_USAGE = `Usage:
  live-server-se init [folder] [options] [--force]

Writes ${CONFIG_FILE} in the current folder from the same folder and options
you would pass to live-server-se, so the next run only needs
"live-server-se". With no options it writes the defaults.

  --force   Replace an existing ${CONFIG_FILE}

Examples:
  live-server-se init
  live-server-se init ./site --port 8080 --no-open
  live-server-se init --php --api /api=http://localhost:3000
`;

/** Options that make no sense in a config file. */
const NOT_SAVED = new Set(["config", "noConfig", "help", "version"]);
/** Options a config file found by itself may not set (see configFile.ts). */
const RUNS_PROGRAMS = new Set(["script", "php-path", "pm"]);
const NUMBERS = new Set(["port", "debounce"]);
const COMMA_LISTS = new Set(["ignore", "ext", "inject"]);

/** Long option name for each short alias, e.g. -p -> --port. */
function longName(name: string): string {
  if (name.startsWith("--")) return name;
  const key = OPTIONS[name].key;
  return Object.keys(OPTIONS).find(
    (n) => n.startsWith("--") && OPTIONS[n].key === key,
  )!;
}

export type ConfigData = Record<string, unknown>;

/**
 * Turns command line arguments into the JSON object of a config file. The
 * arguments are checked with the normal parser first, so a typo fails here
 * and not on the next run.
 */
export function configFromArgs(argv: string[]): ConfigData {
  const parsed = parseArgs(argv);
  const data: ConfigData = { $schema: SCHEMA_URL };
  if (parsed.rootGiven) data.root = parsed.root;
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") break;
    if (!token.startsWith("-") || token === "-") continue;
    const eq = token.indexOf("=");
    const name = longName(eq > 0 ? token.slice(0, eq) : token);
    const spec = OPTIONS[name];
    if (NOT_SAVED.has(spec.key))
      throw new ArgsError(`${name} cannot be saved in ${CONFIG_FILE}.`);
    let value: string | undefined;
    if (spec.kind !== "flag") {
      value = eq > 0 ? token.slice(eq + 1) : argv[++i];
    }
    const key = name.slice(2);
    if (spec.kind === "flag") {
      if (key.startsWith("no-")) data[key.slice(3)] = false;
      else data[key] = true;
    } else if (name === "--header") {
      const at = value!.indexOf(":");
      const headers = (data.headers ?? {}) as Record<string, string>;
      headers[value!.slice(0, at).trim()] = value!.slice(at + 1).trim();
      data.headers = headers;
    } else if (spec.kind === "list") {
      const items = COMMA_LISTS.has(key)
        ? value!.split(",").map((s) => s.trim()).filter(Boolean)
        : [value!];
      data[key] = [...((data[key] as string[]) ?? []), ...items];
    } else {
      data[key] = NUMBERS.has(key) ? Number(value) : value;
    }
  }
  if (Object.keys(data).length === 1) {
    data.port = 5500;
    data.open = true;
  }
  return data;
}

/**
 * Runs "live-server-se init". Returns the exit code and throws ArgsError for
 * bad options or an existing file.
 */
export function initCommand(
  argv: string[],
  cwd: string,
  write: (text: string) => void,
): number {
  if (argv.includes("--help") || argv.includes("-h")) {
    write(INIT_USAGE);
    return 0;
  }
  const force = argv.includes("--force");
  const rest = argv.filter((a) => a !== "--force");
  const data = configFromArgs(rest);
  const file = path.join(cwd, CONFIG_FILE);
  if (!force && fs.existsSync(file))
    throw new ArgsError(
      `${CONFIG_FILE} already exists here. Add --force to replace it.`,
    );
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  // Read it back the way a run will, so the file is known to work.
  readConfig(file, true);
  write(`Wrote ${file}\n`);
  const programs = Object.keys(data).filter((k) => RUNS_PROGRAMS.has(k));
  write(
    programs.length
      ? `It sets ${programs.join(", ")}, which start a program, so run it with: live-server-se --config ${CONFIG_FILE}\n`
      : `Run live-server-se in this folder to use it.\n`,
  );
  return 0;
}
