const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises"),
  os = require("node:os"),
  path = require("node:path"),
  { spawn } = require("node:child_process");
const { parseArgs, ArgsError } = require("../dist/cli/args");
const { launchSpec, runtimeOptions } = require("../dist/cli/spec");
const { openerFor } = require("../dist/cli/browser");
const { jsonReporter } = require("../dist/cli/reporter");
const { run } = require("../dist/cli/run");

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "se-cli-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, "index.html"), "<body>cli</body>");
  return root;
}

test("CLI arguments: defaults, values, lists and errors", () => {
  const d = parseArgs([]);
  assert.equal(d.root, ".");
  assert.equal(d.port, 5500);
  assert.equal(d.host, "127.0.0.1");
  assert.equal(d.open, true);
  assert.equal(d.spa, true);
  const a = parseArgs([
    "site",
    "-p",
    "0",
    "--no-open",
    "--json",
    "--header",
    "X-Test: yes",
    "--ignore=dist/**,tmp/**",
    "--ext",
    "html,css",
    "--no-spa",
    "--php",
    "--php-path=/usr/bin/php8",
  ]);
  assert.equal(a.root, "site");
  assert.equal(a.port, 0);
  assert.equal(a.open, false);
  assert.equal(a.json, true);
  assert.deepEqual(a.headers, { "X-Test": "yes" });
  assert.deepEqual(a.ignored, ["dist/**", "tmp/**"]);
  assert.deepEqual(a.extensions, ["html", "css"]);
  assert.equal(a.spa, false);
  assert.equal(a.php, true);
  assert.equal(a.phpPath, "/usr/bin/php8");
  assert.throws(() => parseArgs(["--port", "99999"]), ArgsError);
  assert.throws(() => parseArgs(["--port"]), ArgsError);
  assert.throws(() => parseArgs(["--nope"]), ArgsError);
  assert.throws(() => parseArgs(["a", "b"]), ArgsError);
  assert.throws(() => parseArgs(["--header", "broken"]), ArgsError);
});

test("CLI launch description: modes, entry and validation", async (t) => {
  const root = await fixture(t);
  const s = launchSpec(parseArgs([root, "--lan"]));
  assert.equal(s.mode, "static");
  assert.equal(s.entry, "index.html");
  assert.equal(s.host, "0.0.0.0");
  assert.equal(
    launchSpec(parseArgs([root, "--proxy", "http://localhost:3000"])).mode,
    "external",
  );
  assert.equal(
    launchSpec(
      parseArgs([
        root,
        "--script",
        "dev",
        "--upstream",
        "http://127.0.0.1:5173",
      ]),
    ).mode,
    "framework",
  );
  assert.throws(() => launchSpec(parseArgs([root, "--script", "dev"])));
  assert.throws(() =>
    launchSpec(parseArgs([root, "--php", "--proxy", "http://localhost:1"])),
  );
  assert.throws(() =>
    launchSpec(parseArgs([root, "--proxy", "http://example.com"])),
  );
  assert.throws(() =>
    launchSpec(parseArgs([root, "--entry", "../outside.html"])),
  );
  assert.throws(() => launchSpec(parseArgs([path.join(root, "missing")])));
  assert.throws(() =>
    runtimeOptions(
      parseArgs(["--https", "--cert", "c.pem"]),
      "media",
      () => {},
    ),
  );
  assert.throws(() =>
    runtimeOptions(parseArgs(["--header", "Bad Name: x"]), "media", () => {}),
  );
});

test("CLI browser opener and JSON output", () => {
  assert.equal(openerFor("http://x", "darwin").command, "open");
  assert.equal(openerFor("http://x", "linux").command, "xdg-open");
  assert.deepEqual(openerFor("http://x/?a=1&b=2", "win32").args.slice(-1), [
    '"http://x/?a=1&b=2"',
  ]);
  const lines = [];
  const r = jsonReporter(false, (l) => lines.push(JSON.parse(l)));
  r.ready({ url: "http://127.0.0.1:1/", root: "/r", mode: "static" });
  assert.equal(lines[0].event, "ready");
  assert.equal(lines[0].url, "http://127.0.0.1:1/");
});

test("CLI run serves the folder with live reload and stops cleanly", async (t) => {
  const root = await fixture(t);
  const write = process.stdout.write;
  process.stdout.write = () => true; // keep the printed URL out of the test report
  let started;
  try {
    started = await run([root, "--port", "0", "--no-open", "--quiet"]);
  } finally {
    process.stdout.write = write;
  }
  t.after(() => started.server.close());
  assert.match(started.url, /^http:\/\/127\.0\.0\.1:\d+\/index\.html$/);
  const response = await fetch(started.url);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /__live_server_se\/client.js/);
  await started.server.close();
  await assert.rejects(fetch(started.url));
});

test("CLI process prints a JSON ready line and exits on a signal", async (t) => {
  const root = await fixture(t);
  const child = spawn(
    process.execPath,
    [
      path.resolve("dist/cli/index.js"),
      root,
      "--port",
      "0",
      "--no-open",
      "--json",
      "--quiet",
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  t.after(() => child.kill("SIGKILL"));
  const ready = await new Promise((resolve, reject) => {
    let buffer = "";
    child.stdout.on("data", (chunk) => {
      buffer += chunk;
      const line = buffer.split("\n").find((l) => l.includes('"ready"'));
      if (line) resolve(JSON.parse(line));
    });
    child.on("exit", (code) => reject(new Error("CLI exited early: " + code)));
    setTimeout(() => reject(new Error("CLI did not start")), 15000);
  });
  assert.equal(ready.mode, "static");
  assert.equal((await fetch(ready.url)).status, 200);
  const exited = new Promise((resolve) => child.on("exit", resolve));
  child.kill("SIGTERM");
  await exited;
});
