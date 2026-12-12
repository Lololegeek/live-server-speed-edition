#!/usr/bin/env node
import { run } from "./run";
import { onShutdown } from "./shutdown";

run(process.argv.slice(2)).then(
  (started) => {
    if (!started) return;
    onShutdown(async () => {
      await started.server.close();
      started.reporter.stopped();
    });
  },
  () => {
    process.exitCode = 1;
  },
);
