/**
 * Errors from the shared runtime keep an English message for logs and the
 * CLI, and carry a translation key so the extension can show them in the
 * user's language.
 */
export type ErrorCode =
  | "startupCancelled"
  | "errTlsPair"
  | "errApiPrefix"
  | "errApiTarget"
  | "errUpstreamNotLocal"
  | "errInvalidScript"
  | "errProcessExited"
  | "errDevServerTimeout"
  | "errUpstreamBusy"
  | "errInjectedFile"
  | "errInvalidHeader"
  | "errRootMissing"
  | "errEntryOutsideRoot"
  | "errNoDevScript";

export class CodedError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    /** Values for {0}, {1}… in the translated text. */
    readonly params: string[] = [],
  ) {
    super(message);
    this.name = "Error";
  }
}

export const cancelled = () =>
  new CodedError("startupCancelled", "Startup cancelled");

function format(text: string, params: string[]): string {
  return text.replace(/\{(\d+)\}/g, (all, i) => params[Number(i)] ?? all);
}

/**
 * Text to show the user for an error: the translated message for coded
 * errors and common listen failures, otherwise the error's own message.
 */
export function describeError(
  error: unknown,
  translate: (key: string) => string,
): string {
  if (error instanceof CodedError)
    return format(translate(error.code), error.params);
  const e = error as NodeJS.ErrnoException & { port?: number };
  if (e?.syscall === "listen" && e.code === "EADDRINUSE")
    return format(translate("errPortInUse"), [String(e.port ?? "")]);
  if (e?.syscall === "listen" && e.code === "EACCES")
    return format(translate("errPortDenied"), [String(e.port ?? "")]);
  return error instanceof Error ? error.message : String(error);
}
