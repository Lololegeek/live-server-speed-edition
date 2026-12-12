const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises"),
  os = require("node:os"),
  path = require("node:path"),
  { spawn } = require("node:child_process");
const { ArgsError } = require("../dist/cli/args");
const { parseInstallArgs } = require("../dist/cli/extension/args");
const { editorById } = require("../dist/cli/extension/editors");
const {
  onPath,
  knownLocations,
  findEditor,
} = require("../dist/cli/extension/locate");
const { shellLine } = require("../dist/cli/extension/spawnEditor");
const {
  installExtension,
  EXTENSION_ID,
} = require("../dist/cli/extension/command");

function machine(platform, files, env = {}) {
  return {
    platform,
    env,
    home: platform === "win32" ? "C:\\Users\\me" : "/home/me",
    exists: (f) => files.includes(f),
  };
}

function deps(m, code = 0, existing = []) {
  const calls = [];
  let out = "";
  return {
    calls,
    output: () => out,
    machine: m,
    runEditor: async (bin, args) => {
      calls.push([bin, ...args]);
      return code;
    },
    write: (t) => (out += t),
    fileExists: (f) => existing.includes(f),
    cwd: "/work",
  };
}

test("install-extension arguments", () => {
  assert.deepEqual(parseInstallArgs([], "/work"), { help: false });
  assert.equal(parseInstallArgs(["--editor", "cursor"]).editor.id, "cursor");
  assert.equal(parseInstallArgs(["--editor=codium"]).editor.id, "codium");
  assert.equal(
    parseInstallArgs(["--vsix", "x/ext.vsix"], "/work").vsix,
    path.resolve("/work", "x/ext.vsix"),
  );
  assert.equal(parseInstallArgs(["-h"]).help, true);
  assert.throws(() => parseInstallArgs(["--editor", "vim"]), ArgsError);
  assert.throws(() => parseInstallArgs(["--editor"]), ArgsError);
  assert.throws(() => parseInstallArgs(["--vsix", "ext.zip"]), ArgsError);
  assert.throws(() => parseInstallArgs(["--port", "1"]), ArgsError);
});

test("editors are found on PATH, with PATHEXT on Windows", () => {
  const linux = machine("linux", ["/opt/bin/code"], {
    PATH: "/usr/bin:/opt/bin",
  });
  assert.equal(onPath("code", linux), "/opt/bin/code");
  assert.equal(onPath("cursor", linux), undefined);
  const win = machine("win32", ["C:\\Tools\\code.cmd"], {
    Path: "C:\\Windows;C:\\Tools",
    PATHEXT: ".EXE;.CMD",
  });
  assert.equal(onPath("code", win), "C:\\Tools\\code.cmd");
});

test("editors are found in their usual folders when not on PATH", () => {
  const win = machine(
    "win32",
    [
      "C:\\Users\\me\\AppData\\Local\\Programs\\Microsoft VS Code\\bin\\code.cmd",
    ],
    { localappdata: "C:\\Users\\me\\AppData\\Local", PATH: "" },
  );
  assert.deepEqual(findEditor(win), {
    editor: editorById("code"),
    bin: "C:\\Users\\me\\AppData\\Local\\Programs\\Microsoft VS Code\\bin\\code.cmd",
  });
  const mac = machine("darwin", [], {});
  assert.ok(
    knownLocations(editorById("cursor"), mac).includes(
      "/Applications/Cursor.app/Contents/Resources/app/bin/cursor",
    ),
  );
  // A variable that is not set drops that location instead of guessing.
  assert.equal(
    knownLocations(editorById("codium"), machine("win32", [], {})).length,
    0,
  );
});

test("the first editor found wins, unless one is asked for", () => {
  const m = machine("linux", ["/usr/bin/cursor", "/usr/bin/codium"], {
    PATH: "",
  });
  assert.equal(findEditor(m).editor.id, "cursor");
  assert.equal(findEditor(m, editorById("codium")).bin, "/usr/bin/codium");
  assert.equal(findEditor(m, editorById("code")), undefined);
});

test("Windows command lines are quoted and refuse cmd.exe expansions", () => {
  assert.equal(
    shellLine("C:\\VS Code\\bin\\code.cmd", [
      "--install-extension",
      "a b.vsix",
    ]),
    '"C:\\VS Code\\bin\\code.cmd" "--install-extension" "a b.vsix"',
  );
  assert.throws(() => shellLine("code.cmd", ["%PATH%.vsix"]));
  assert.throws(() => shellLine("code.cmd", ['a".vsix']));
});

test("install-extension runs the editor with the Marketplace id", async () => {
  const d = deps(machine("linux", ["/usr/bin/code"], { PATH: "/usr/bin" }));
  assert.equal(await installExtension([], d), 0);
  assert.deepEqual(d.calls, [
    ["/usr/bin/code", "--install-extension", EXTENSION_ID, "--force"],
  ]);
  assert.match(d.output(), /Done\. Reload the VS Code windows/);
});

test("install-extension installs a local .vsix and checks it exists", async () => {
  const vsix = path.resolve("/work", "ext.vsix");
  const m = machine("linux", ["/usr/bin/cursor"], { PATH: "/usr/bin" });
  const missing = deps(m);
  assert.equal(await installExtension(["--vsix", "ext.vsix"], missing), 1);
  assert.equal(missing.calls.length, 0);
  assert.match(missing.output(), /No such file/);
  const ok = deps(m, 0, [vsix]);
  assert.equal(
    await installExtension(["--editor", "cursor", "--vsix", "ext.vsix"], ok),
    0,
  );
  assert.deepEqual(ok.calls[0].slice(1), [
    "--install-extension",
    vsix,
    "--force",
  ]);
});

test("install-extension explains a missing editor and a failed install", async () => {
  const none = deps(machine("linux", [], { PATH: "" }));
  assert.equal(await installExtension([], none), 1);
  assert.match(none.output(), /Could not find VS Code, VS Code Insiders/);
  assert.match(none.output(), /Install 'code' command in PATH/);
  const failed = deps(
    machine("linux", ["/usr/bin/cursor"], { PATH: "/usr/bin" }),
    3,
  );
  assert.equal(await installExtension([], failed), 3);
  assert.match(failed.output(), /exited with code 3/);
  assert.match(failed.output(), /--editor cursor --vsix/);
});

test("CLI process: install-extension calls the code command found on PATH", async (t) => {
  const bin = await fs.mkdtemp(path.join(os.tmpdir(), "se-code-"));
  t.after(() => fs.rm(bin, { recursive: true, force: true }));
  const record = path.join(bin, "args.txt");
  if (process.platform === "win32")
    await fs.writeFile(
      path.join(bin, "code.cmd"),
      '@echo %*> "%~dp0args.txt"\r\n',
    );
  else {
    await fs.writeFile(
      path.join(bin, "code"),
      `#!/bin/sh\necho "$@" > "${record}"\n`,
    );
    await fs.chmod(path.join(bin, "code"), 0o755);
  }
  const env = { ...process.env };
  for (const k of Object.keys(env))
    if (k.toLowerCase() === "path") delete env[k];
  env.PATH = bin;
  const cli = path.join(__dirname, "..", "dist", "cli", "index.js");
  const result = await new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, "install-extension"], { env });
    let err = "";
    child.stderr.on("data", (d) => (err += d));
    child.on("exit", (code) => resolve({ code, err }));
  });
  assert.equal(result.code, 0, result.err);
  const recorded = (await fs.readFile(record, "utf8")).replace(/"/g, "").trim();
  assert.equal(recorded, `--install-extension ${EXTENSION_ID} --force`);

  const bad = await new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [cli, "install-extension", "--editor", "vim"],
      { env },
    );
    let err = "";
    child.stderr.on("data", (d) => (err += d));
    child.on("exit", (code) => resolve({ code, err }));
  });
  assert.equal(bad.code, 1);
  assert.match(bad.err, /Unknown editor "vim"/);
});
