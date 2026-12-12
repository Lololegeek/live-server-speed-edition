import * as fs from "fs";
import { parseInstallArgs } from "./args";
import { INSTALL_USAGE } from "./help";
import { findEditor, Machine, thisMachine } from "./locate";
import { EditorRunner, spawnEditor } from "./spawnEditor";

export const EXTENSION_ID = "Lololegeek.live-server-speed-edition";
export const RELEASES_URL =
  "https://github.com/Lololegeek/live-server-speed-edition/releases";

export interface InstallDeps {
  machine: Machine;
  runEditor: EditorRunner;
  write(text: string): void;
  fileExists(file: string): boolean;
  cwd: string;
}

export function defaultDeps(): InstallDeps {
  return {
    machine: thisMachine(),
    runEditor: spawnEditor,
    write: (t) => process.stderr.write(t),
    fileExists: (f) => fs.existsSync(f),
    cwd: process.cwd(),
  };
}

function notFound(wanted?: string): string {
  const which = wanted ?? "VS Code, VS Code Insiders, Cursor or VSCodium";
  return (
    `Could not find ${which}. Install it, or add its command to PATH: in VS Code, ` +
    `run "Shell Command: Install 'code' command in PATH" from the Command Palette. ` +
    `You can also install the extension from the Marketplace: ${EXTENSION_ID}.`
  );
}

/**
 * Installs or updates the extension through an editor's command line.
 * Returns the exit code; throws ArgsError for bad options.
 */
export async function installExtension(
  argv: string[],
  deps = defaultDeps(),
): Promise<number> {
  const args = parseInstallArgs(argv, deps.cwd);
  if (args.help) {
    process.stdout.write(INSTALL_USAGE);
    return 0;
  }
  if (args.vsix && !deps.fileExists(args.vsix)) {
    deps.write(`No such file: ${args.vsix}\n`);
    return 1;
  }
  const found = findEditor(deps.machine, args.editor);
  if (!found) {
    deps.write(notFound(args.editor?.label) + "\n");
    return 1;
  }
  const target = args.vsix ?? EXTENSION_ID;
  deps.write(`Installing ${target} in ${found.editor.label} (${found.bin})\n`);
  const code = await deps.runEditor(found.bin, [
    "--install-extension",
    target,
    "--force",
  ]);
  if (code === 0) {
    deps.write(
      `Done. Reload the ${found.editor.label} windows that are already open.\n`,
    );
    return 0;
  }
  deps.write(`${found.editor.label} exited with code ${code}.\n`);
  if (
    !args.vsix &&
    found.editor.id !== "code" &&
    found.editor.id !== "code-insiders"
  )
    deps.write(
      `If ${found.editor.label} cannot find the extension in its marketplace, download the .vsix from ` +
        `${RELEASES_URL} and run: live-server-se install-extension --editor ${found.editor.id} --vsix <file>\n`,
    );
  return code;
}
