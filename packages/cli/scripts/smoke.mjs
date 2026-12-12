// Installs the packed tarball into a throwaway folder and checks that the
// command answers --version and serves a page with --json.
import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const pkg = fileURLToPath(new URL("..", import.meta.url));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const work = mkdtempSync(join(tmpdir(), "live-server-se-smoke-"));

try {
  execFileSync(npm, ["pack", "--pack-destination", work], {
    cwd: pkg,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  const tarball = readdirSync(work).find((f) => f.endsWith(".tgz"));
  const prefix = join(work, "install");
  execFileSync(
    npm,
    [
      "install",
      "--prefix",
      prefix,
      "--no-audit",
      "--no-fund",
      join(work, tarball),
    ],
    {
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );
  const cli = join(prefix, "node_modules", "live-server-se", "dist", "cli.js");

  const version = execFileSync(process.execPath, [cli, "--version"], {
    encoding: "utf8",
  }).trim();
  const expected = JSON.parse(
    execFileSync(npm, ["pkg", "get", "version"], {
      cwd: pkg,
      encoding: "utf8",
      shell: process.platform === "win32",
    }),
  );
  if (version !== expected)
    throw new Error(`--version printed ${version}, expected ${expected}`);

  const site = join(work, "site");
  mkdirSync(site);
  writeFileSync(
    join(site, "index.html"),
    "<!doctype html><title>smoke</title><body>ok</body>",
  );
  const server = spawn(process.execPath, [
    cli,
    site,
    "--port",
    "0",
    "--no-open",
    "--json",
  ]);
  const ready = await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("No ready event within 15 s")),
      15000,
    );
    createInterface({ input: server.stdout }).on("line", (line) => {
      const event = JSON.parse(line);
      if (event.event === "ready") {
        clearTimeout(timer);
        resolve(event);
      }
    });
    server.on("exit", (code) =>
      reject(new Error(`Server exited with ${code}`)),
    );
  });
  const html = await (await fetch(ready.url)).text();
  server.kill("SIGTERM");
  if (!html.includes("ok") || !html.includes("/__live_server_se/client.js"))
    throw new Error("Page was not served with live reload");
  console.log(
    `Smoke test passed: live-server-se ${version} served ${ready.url}`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
