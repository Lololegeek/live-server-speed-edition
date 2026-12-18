import * as fs from "fs";
import * as path from "path";
import { ArgsError, OPTIONS } from "./args";

/** Name of the config file the CLI looks for in the current folder. */
export const CONFIG_FILE = "live-server-se.json";

/** Keys that only make sense on the command line. */
const COMMAND_LINE_ONLY = new Set(["config", "no-config", "help", "version"]);

/**
 * Keys that start a program. A config file found by itself in the current
 * folder could come from a cloned project, so it may not set them; pass the
 * file with --config to allow them.
 */
const RUNS_PROGRAMS = new Set(["script", "php-path", "pm"]);

/** Paths in the file are relative to the file's own folder. */
const PATH_KEYS = new Set(["root", "cert", "key"]);

export interface ConfigFile {
  file: string;
  /** Arguments to put before the command line ones, so the command line wins. */
  argv: string[];
  /** Folder to serve when the command line names none. */
  root?: string;
}

function text(file: string, key: string, value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  throw new ArgsError(`"${key}" in ${file} must be a string or a number.`);
}

/** Reads a config file and turns it into command line arguments. */
export function readConfig(file: string, explicit: boolean): ConfigFile {
  let data: unknown;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    const e = error as NodeJS.ErrnoException;
    throw new ArgsError(
      e.code === "ENOENT"
        ? `Config file not found: ${file}`
        : `Could not read ${file}: ${e.message}`,
    );
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new ArgsError(`${file} must hold a JSON object.`);
  const base = path.dirname(file);
  const argv: string[] = [];
  let root: string | undefined;
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (key === "$schema") continue;
    if (COMMAND_LINE_ONLY.has(key))
      throw new ArgsError(`"${key}" can only be used on the command line.`);
    if (!explicit && RUNS_PROGRAMS.has(key))
      throw new ArgsError(
        `"${key}" in ${file} starts a program, so it is only read when you pass the file with --config.`,
      );
    if (key === "root") {
      root = path.resolve(base, text(file, key, value));
      continue;
    }
    const name = key === "headers" ? "--header" : "--" + key;
    const spec = OPTIONS[name];
    const negated = OPTIONS["--no-" + key];
    if (!spec && !negated)
      throw new ArgsError(`Unknown key "${key}" in ${file}.`);
    if (typeof value === "boolean") {
      if (spec?.kind === "flag") {
        if (value) argv.push(name);
        else if (negated) argv.push("--no-" + key);
      } else if (!spec && negated) {
        if (!value) argv.push("--no-" + key);
      } else throw new ArgsError(`"${key}" in ${file} needs a value.`);
      continue;
    }
    if (!spec || spec.kind === "flag")
      throw new ArgsError(`"${key}" in ${file} must be true or false.`);
    if (spec.kind === "value") {
      if (Array.isArray(value))
        throw new ArgsError(`"${key}" in ${file} takes one value.`);
      const v = text(file, key, value);
      argv.push(`${name}=${PATH_KEYS.has(key) ? path.resolve(base, v) : v}`);
      continue;
    }
    if (name === "--header" && value && typeof value === "object" && !Array.isArray(value)) {
      for (const [header, v] of Object.entries(value))
        argv.push(`--header=${header}: ${text(file, key, v)}`);
      continue;
    }
    for (const item of Array.isArray(value) ? value : [value])
      argv.push(`${name}=${text(file, key, item)}`);
  }
  return { file, argv, root };
}

/**
 * Finds the config file for a run: the one named by --config, otherwise
 * live-server-se.json in the current folder unless --no-config is given.
 */
export function findConfig(
  config: string | undefined,
  noConfig: boolean,
  cwd: string,
): ConfigFile | undefined {
  if (config) {
    if (noConfig) throw new ArgsError("Use --config or --no-config, not both.");
    return readConfig(path.resolve(cwd, config), true);
  }
  if (noConfig) return undefined;
  const file = path.join(cwd, CONFIG_FILE);
  return fs.existsSync(file) ? readConfig(file, false) : undefined;
}
