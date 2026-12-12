const SIGNALS: NodeJS.Signals[] = ["SIGINT", "SIGTERM", "SIGHUP"];

/** Stops the server once on Ctrl+C or a kill signal, then exits. A second Ctrl+C forces exit. */
export function onShutdown(stop: () => Promise<void>): void {
  let stopping = false;
  const handler = () => {
    if (stopping) process.exit(130);
    stopping = true;
    stop().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  };
  for (const signal of SIGNALS) {
    try {
      process.on(signal, handler);
    } catch {
      // SIGHUP is not available on every platform.
    }
  }
}
