export interface Reporter {
  log(message: string): void;
  ready(info: { url: string; root: string; mode: string }): void;
  error(message: string): void;
  console(level: string, message: string): void;
  stopped(): void;
}

type Write = (line: string) => void;

const out: Write = (line) => process.stdout.write(line + "\n");
const err: Write = (line) => process.stderr.write(line + "\n");

/** Human readable output; logs go to stderr so stdout stays clean for the URL. */
export function textReporter(
  quiet: boolean,
  stdout = out,
  stderr = err,
): Reporter {
  return {
    log: (m) => {
      if (!quiet) stderr(new Date().toLocaleTimeString() + " " + m);
    },
    ready: ({ url, root, mode }) => {
      if (!quiet) stderr(`Serving ${root} (${mode}). Press Ctrl+C to stop.`);
      stdout(url);
    },
    error: (m) => stderr("Error: " + m),
    console: (level, message) => {
      if (!quiet || level === "error")
        stderr(`[browser ${level}] ${message.replace(/[\r\n]+/g, " ")}`);
    },
    stopped: () => {
      if (!quiet) stderr("Server stopped.");
    },
  };
}

/** One JSON object per line on stdout, for scripts and AI agents. */
export function jsonReporter(quiet: boolean, stdout = out): Reporter {
  const emit = (event: string, data: Record<string, unknown> = {}) =>
    stdout(JSON.stringify({ event, time: new Date().toISOString(), ...data }));
  return {
    log: (message) => {
      if (!quiet) emit("log", { message });
    },
    ready: (info) => emit("ready", info),
    error: (message) => emit("error", { message }),
    console: (level, message) => {
      if (!quiet || level === "error") emit("console", { level, message });
    },
    stopped: () => emit("stopped"),
  };
}
