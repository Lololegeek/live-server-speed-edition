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

test("CLI API routes, injected files and console flag", async (t) => {
  const root = await fixture(t);
  await fs.writeFile(path.join(root, "extra.css"), "body{color:red}");
  const a = parseArgs([
    "--api",
    "/api=http://127.0.0.1:3000",
    "--api-strip=/backend=http://localhost:4000",
    "--inject",
    "extra.css",
    "--console",
  ]);
  assert.deepEqual(a.api, [
    { prefix: "/api", target: "http://127.0.0.1:3000", stripPrefix: false },
    { prefix: "/backend", target: "http://localhost:4000", stripPrefix: true },
  ]);
  assert.deepEqual(a.inject, ["extra.css"]);
  assert.equal(a.console, true);
  assert.throws(() => parseArgs(["--api", "/api"]), ArgsError);
  assert.throws(() => parseArgs(["--api", "=http://localhost:1"]), ArgsError);
  const o = runtimeOptions(a, "media", () => {}, root);
  assert.equal(o.browserConsole, true);
  assert.equal(o.apiProxy.length, 2);
  assert.deepEqual(o.injectedFiles, [path.join(root, "extra.css")]);
  const bad = (argv) => () =>
    runtimeOptions(parseArgs(argv), "media", () => {}, root);
  assert.throws(bad(["--api", "/api=http://example.com"]), ArgsError);
  assert.throws(bad(["--api", "/api/=http://localhost:3000"]), ArgsError);
  assert.throws(bad(["--api", "/api=http://localhost:3000/v1"]), ArgsError);
  assert.throws(bad(["--inject", "index.html"]), ArgsError);
  assert.throws(bad(["--inject", "missing.js"]), ArgsError);
  assert.throws(bad(["--inject", "../outside.css"]), ArgsError);
});

test("CLI run forwards API routes, injects files and reports console events", async (t) => {
  const http = require("node:http");
  const { WebSocket } = require("ws");
  const root = await fixture(t);
  await fs.writeFile(path.join(root, "extra.js"), "window.extra = 1;");
  const backend = http.createServer((req, res) => res.end("backend " + req.url));
  await new Promise((resolve) => backend.listen(0, "127.0.0.1", resolve));
  t.after(() => backend.close());
  const target = "http://127.0.0.1:" + backend.address().port;
  const lines = [];
  const write = process.stdout.write;
  process.stdout.write = (chunk) => {
    String(chunk)
      .split("\n")
      .filter(Boolean)
      .forEach((l) => lines.push(JSON.parse(l)));
    return true;
  };
  let started;
  try {
    started = await run([
      root,
      "--port",
      "0",
      "--no-open",
      "--json",
      "--api",
      "/api=" + target,
      "--api-strip",
      "/strip=" + target,
      "--inject",
      "extra.js",
      "--console",
    ]);
    t.after(() => started.server.close());
    const origin = new URL(started.url).origin;
    assert.equal(
      await (await fetch(origin + "/api/users?q=1")).text(),
      "backend /api/users?q=1",
    );
    assert.equal(
      await (await fetch(origin + "/strip/users")).text(),
      "backend /users",
    );
    const client = await (await fetch(origin + "/__live_server_se/client.js")).text();
    assert.match(client, /__liveServerSEConsole=true/);
    assert.match(client, /\/__live_server_se\/injected\/0/);
    assert.equal(
      await (await fetch(origin + "/__live_server_se/injected/0")).text(),
      "window.extra = 1;",
    );
    const ws = new WebSocket(origin.replace("http", "ws") + "/__live_server_se/ws", {
      origin,
    });
    await new Promise((resolve, reject) => {
      ws.on("open", resolve);
      ws.on("error", reject);
    });
    ws.send(JSON.stringify({ type: "console", level: "warn", message: "hello\nagent" }));
    for (let i = 0; i < 50 && !lines.some((l) => l.event === "console"); i++)
      await new Promise((r) => setTimeout(r, 20));
    ws.close();
  } finally {
    process.stdout.write = write;
  }
  const event = lines.find((l) => l.event === "console");
  assert.ok(event, "a console event is printed");
  assert.equal(event.level, "warn");
  assert.equal(event.message, "hello\nagent");
});

test("CLI config file: options, paths, precedence and safety", async (t) => {
  const { findConfig, CONFIG_FILE } = require("../dist/cli/configFile");
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "se-config-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, CONFIG_FILE);
  const write = (data) => fs.writeFile(file, JSON.stringify(data));
  await write({
    $schema: "ignored",
    root: "site",
    port: 8080,
    open: false,
    spa: false,
    lan: true,
    ignore: ["dist/**", "tmp/**"],
    headers: { "X-Test": "yes" },
    cert: "certs/dev.pem",
    key: "certs/dev-key.pem",
    https: true,
  });
  const config = findConfig(undefined, false, dir);
  assert.equal(config.file, file);
  assert.equal(config.root, path.join(dir, "site"));
  const cli = parseArgs(["--port", "0"]);
  const merged = parseArgs([...config.argv, "--port", "0"]);
  assert.equal(cli.rootGiven, false);
  assert.equal(merged.port, 0, "command line wins");
  assert.equal(merged.open, false);
  assert.equal(merged.spa, false);
  assert.equal(merged.lan, true);
  assert.equal(merged.https, true);
  assert.deepEqual(merged.ignored, ["dist/**", "tmp/**"]);
  assert.deepEqual(merged.headers, { "X-Test": "yes" });
  assert.equal(merged.cert, path.join(dir, "certs", "dev.pem"));
  assert.equal(merged.key, path.join(dir, "certs", "dev-key.pem"));
  assert.equal(parseArgs(["site"]).rootGiven, true);
  assert.equal(findConfig(undefined, true, dir), undefined);
  assert.throws(() => findConfig(CONFIG_FILE, true, dir), ArgsError);
  for (const bad of [
    { nope: 1 },
    { help: true },
    { config: "other.json" },
    { port: true },
    { lan: "yes" },
    { entry: ["a", "b"] },
    [1, 2],
  ]) {
    await write(bad);
    assert.throws(() => findConfig(undefined, false, dir), ArgsError);
  }
  await fs.writeFile(file, "{ not json");
  assert.throws(() => findConfig(undefined, false, dir), ArgsError);
  await write({ script: "dev", upstream: "http://localhost:5173" });
  assert.throws(
    () => findConfig(undefined, false, dir),
    /only read when you pass the file with --config/,
  );
  const explicit = findConfig(CONFIG_FILE, false, dir);
  assert.deepEqual(parseArgs(explicit.argv).script, "dev");
  assert.throws(() => findConfig("missing.json", false, dir), /not found/);
});

test("CLI run reads live-server-se.json from the current folder", async (t) => {
  const root = await fixture(t);
  await fs.mkdir(path.join(root, "public"));
  await fs.writeFile(path.join(root, "public", "index.html"), "<body>pub</body>");
  await fs.writeFile(
    path.join(root, "live-server-se.json"),
    JSON.stringify({ root: "public", port: 0, open: false, json: true }),
  );
  const lines = [];
  const write = process.stdout.write;
  process.stdout.write = (chunk) => {
    String(chunk)
      .split("\n")
      .filter(Boolean)
      .forEach((l) => lines.push(JSON.parse(l)));
    return true;
  };
  let started;
  try {
    started = await run([], root);
  } finally {
    process.stdout.write = write;
  }
  t.after(() => started.server.close());
  const ready = lines.find((l) => l.event === "ready");
  assert.equal(await fs.realpath(ready.root), await fs.realpath(path.join(root, "public")));
  assert.ok(lines.some((l) => l.event === "log" && /Using config/.test(l.message)));
  assert.match(await (await fetch(started.url)).text(), /pub/);
  await started.server.close();
});

test("CLI config schema lists every option a config file can set", () => {
  const { OPTIONS } = require("../dist/cli/args");
  const schema = require("../schemas/live-server-se.schema.json");
  const keys = new Set(Object.keys(schema.properties));
  const settable = Object.keys(OPTIONS)
    .filter((name) => name.startsWith("--"))
    .map((name) => name.slice(2))
    .filter((name) => !["config", "no-config", "help", "version"].includes(name))
    .map((name) => (name.startsWith("no-") ? name.slice(3) : name));
  for (const key of [...settable, "root", "headers"])
    assert.ok(keys.has(key), `schema is missing "${key}"`);
  const manifest = require("../package.json");
  assert.ok(
    manifest.contributes.jsonValidation.some(
      (v) => v.fileMatch === "live-server-se.json" && v.url === "./schemas/live-server-se.schema.json",
    ),
  );
});

test("CLI init saves the folder and options to a config file the next run reads", async (t) => {
  const { initCommand, configFromArgs, SCHEMA_URL } = require("../dist/cli/init");
  const { findConfig, CONFIG_FILE } = require("../dist/cli/configFile");
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "se-init-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));

  // No options: a starter file with the defaults.
  assert.deepEqual(configFromArgs([]), { $schema: SCHEMA_URL, port: 5500, open: true });

  const argv = [
    "./site", "-p", "8080", "--no-open", "--no-spa", "--header", "X-A: 1",
    "--header=X-B: 2", "--ignore", "a/**,b/**", "--api", "/api=http://localhost:3000",
    "--api-strip=/v1=http://localhost:4000", "--console", "-q",
  ];
  const out = [];
  assert.equal(initCommand(argv, dir, (s) => out.push(s)), 0);
  const file = path.join(dir, CONFIG_FILE);
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  assert.deepEqual(data, {
    $schema: SCHEMA_URL,
    root: "./site",
    port: 8080,
    open: false,
    spa: false,
    headers: { "X-A": "1", "X-B": "2" },
    ignore: ["a/**", "b/**"],
    api: ["/api=http://localhost:3000"],
    "api-strip": ["/v1=http://localhost:4000"],
    console: true,
    quiet: true,
  });
  assert.match(out.join(""), /Run live-server-se in this folder/);

  // The next run reads the same options back.
  const config = findConfig(undefined, false, dir);
  const saved = parseArgs(config.argv);
  const direct = parseArgs(argv);
  for (const key of ["port", "open", "spa", "headers", "ignored", "api", "console", "quiet"])
    assert.deepEqual(saved[key], direct[key], key);
  assert.equal(config.root, path.join(dir, "site"));

  // An existing file is kept unless --force is given.
  assert.throws(() => initCommand([], dir, () => {}), /already exists/);
  assert.equal(initCommand(["--force", "--php"], dir, () => {}), 0);
  assert.deepEqual(JSON.parse(await fs.readFile(file, "utf8")), { $schema: SCHEMA_URL, php: true });

  // Options that start a program are saved, with a note on how to run them.
  const notes = [];
  initCommand(["--force", "--script", "dev", "--upstream", "http://localhost:5173"], dir, (s) => notes.push(s));
  assert.match(notes.join(""), /--config live-server-se\.json/);

  // Typos and command line only options fail before anything is written.
  assert.throws(() => configFromArgs(["--prot", "1"]), ArgsError);
  assert.throws(() => configFromArgs(["--config", "x.json"]), /cannot be saved/);
  assert.throws(() => configFromArgs(["--port", "99999"]), ArgsError);
});
