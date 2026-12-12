import { spawn } from "child_process";

/** Runs an editor's command line and resolves with its exit code. */
export type EditorRunner = (bin: string, args: string[]) => Promise<number>;

/**
 * Windows editors ship their command as a .cmd file, which Node only runs
 * through the shell. Every argument is quoted, and characters cmd.exe would
 * still interpret inside quotes are refused.
 */
export function shellLine(bin: string, args: string[]): string {
  for (const part of [bin, ...args])
    if (/["%\r\n]/.test(part))
      throw new Error(
        `Cannot pass ${JSON.stringify(part)} to the editor command on Windows.`,
      );
  return [bin, ...args].map((a) => `"${a}"`).join(" ");
}

export const spawnEditor: EditorRunner = (bin, args) =>
  new Promise((resolve, reject) => {
    const viaShell = process.platform === "win32" && /\.(cmd|bat)$/i.test(bin);
    const child = viaShell
      ? spawn(shellLine(bin, args), {
          shell: true,
          stdio: ["ignore", "inherit", "inherit"],
          windowsHide: true,
        })
      : spawn(bin, args, { stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => resolve(code ?? 1));
  });
