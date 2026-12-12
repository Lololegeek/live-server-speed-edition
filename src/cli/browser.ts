import { spawn } from "child_process";

/** Command that opens a URL with the system's default browser. */
export function openerFor(
  url: string,
  platform: NodeJS.Platform = process.platform,
): { command: string; args: string[] } {
  if (platform === "win32")
    // The empty "" is the window title that start expects before the target;
    // quoting keeps cmd.exe from reading & or ^ in the URL.
    return {
      command: "cmd.exe",
      args: ["/d", "/c", "start", '""', `"${url}"`],
    };
  if (platform === "darwin") return { command: "open", args: [url] };
  return { command: "xdg-open", args: [url] };
}

export function openBrowser(url: string, log: (m: string) => void): void {
  if (!/^https?:\/\//.test(url)) return;
  const { command, args } = openerFor(url);
  try {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      windowsVerbatimArguments: process.platform === "win32",
    });
    child.on("error", () => log("Could not open a browser. Open " + url));
    child.unref();
  } catch {
    log("Could not open a browser. Open " + url);
  }
}
