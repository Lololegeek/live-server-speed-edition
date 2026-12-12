import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { Editor, EDITORS } from "./editors";

/** What locating an editor may look at, so tests can fake a machine. */
export interface Machine {
  platform: NodeJS.Platform;
  env: NodeJS.ProcessEnv;
  home: string;
  exists(file: string): boolean;
}

export function thisMachine(): Machine {
  return {
    platform: process.platform,
    env: process.env,
    home: os.homedir(),
    exists: (file) => {
      try {
        return fs.statSync(file).isFile();
      } catch {
        return false;
      }
    },
  };
}

function pathFor(platform: NodeJS.Platform) {
  return platform === "win32" ? path.win32 : path.posix;
}

/** Environment variables are case-insensitive on Windows. */
function variable(env: NodeJS.ProcessEnv, name: string): string | undefined {
  const key = Object.keys(env).find(
    (k) => k.toLowerCase() === name.toLowerCase(),
  );
  return key ? env[key] : undefined;
}

/** Full path of a command found on PATH, with PATHEXT on Windows. */
export function onPath(command: string, m: Machine): string | undefined {
  const p = pathFor(m.platform);
  const dirs = (variable(m.env, "PATH") ?? "")
    .split(p.delimiter)
    .filter(Boolean);
  const exts =
    m.platform === "win32"
      ? (variable(m.env, "PATHEXT") ?? ".COM;.EXE;.BAT;.CMD")
          .split(";")
          .filter(Boolean)
      : [""];
  for (const dir of dirs)
    for (const ext of exts) {
      const file = p.join(dir, command + ext.toLowerCase());
      if (m.exists(file)) return file;
    }
  return undefined;
}

/** Usual install places of an editor's command on this platform. */
export function knownLocations(editor: Editor, m: Machine): string[] {
  const p = pathFor(m.platform);
  const out: string[] = [];
  for (const segments of editor.locations[m.platform] ?? []) {
    const parts = segments.map((s) =>
      s === "~" ? m.home : s.startsWith("$") ? variable(m.env, s.slice(1)) : s,
    );
    if (parts.every((x): x is string => !!x)) out.push(p.join(...parts));
  }
  return out;
}

export function locate(editor: Editor, m: Machine): string | undefined {
  return (
    onPath(editor.command, m) ??
    knownLocations(editor, m).find((f) => m.exists(f))
  );
}

export interface Found {
  editor: Editor;
  bin: string;
}

/** The editor asked for, or the first one found in EDITORS order. */
export function findEditor(m: Machine, wanted?: Editor): Found | undefined {
  for (const editor of wanted ? [wanted] : EDITORS) {
    const bin = locate(editor, m);
    if (bin) return { editor, bin };
  }
  return undefined;
}
