const { test } = require("node:test");
const assert = require("node:assert/strict");
test("activation registers every contributed command with a clean initial lifecycle", () => {
  const Module = require("node:module");
  const original = Module._load;
  const commands = new Map();
  const disposables = [];
  const item = () => ({ show() {}, hide() {}, dispose() {}, text: "" });
  const disposable = () => ({ dispose() {} });
  const vscode = {
    StatusBarAlignment: { Left: 1 },
    window: {
      createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }),
      createStatusBarItem: item,
    },
    commands: {
      registerCommand: (id, fn) => {
        commands.set(id, fn);
        return disposable();
      },
    },
    workspace: {
      getConfiguration: () => ({ get: (_key, fallback) => fallback }),
      onDidChangeConfiguration: disposable,
      onDidSaveTextDocument: disposable,
      onDidChangeTextDocument: disposable,
    },
    env: { language: "en" },
  };
  Module._load = function (id, ...args) {
    return id === "vscode" ? vscode : original.call(this, id, ...args);
  };
  try {
    const extension = require("../dist/extension");
    extension.activate({
      subscriptions: disposables,
      workspaceState: { get: () => undefined },
    });
    const manifest = require("../package.json");
    for (const command of manifest.contributes.commands)
      assert.ok(commands.has(command.command), command.command);
    for (const d of disposables) d.dispose();
  } finally {
    Module._load = original;
  }
});

test("session manager keeps independent launches and broadcasts edits and shutdown", async () => {
  const Module = require("node:module"),
    original = Module._load,
    instances = [];
  class Fake {
    constructor() {
      instances.push(this);
      this.active = false;
      this.starting = false;
      this.output = {};
    }
    setVisible(value) {
      this.visible = value;
    }
    render() {}
    log() {}
    async start(spec) {
      this.last = spec;
      this.active = true;
    }
    async stop() {
      this.active = false;
    }
    changed(file, content) {
      this.edit = { file, content };
    }
    dispose() {}
  }
  Module._load = function (id, ...args) {
    return id === "../core/controller"
      ? { Controller: Fake }
      : id === "vscode"
        ? {}
        : original.call(this, id, ...args);
  };
  try {
    delete require.cache[require.resolve("../dist/sessions/manager")];
    const { SessionManager } = require("../dist/sessions/manager");
    const manager = new SessionManager({});
    await manager.start({ workspace: "/project", port: 5500, mode: "static" });
    await manager.start({ workspace: "/project", port: 5501, mode: "php" });
    assert.equal(instances.length, 2);
    assert.ok(instances.every((s) => s.active));
    assert.equal(instances[0].visible, false);
    assert.equal(instances[1].visible, true);
    manager.changed("/project/index.html", "new");
    assert.ok(instances.every((s) => s.edit.content === "new"));
    await manager.start({ workspace: "/project", port: 5500, mode: "static" });
    assert.equal(instances.length, 2);
    await manager.stopAll();
    assert.ok(instances.every((s) => !s.active));
  } finally {
    Module._load = original;
  }
});

test("every language has the same translation keys as English", () => {
  const { TRANSLATIONS } = require("../dist/ui/translations");
  const english = Object.keys(TRANSLATIONS.en).sort();
  assert.ok(english.length > 0);
  for (const [code, table] of Object.entries(TRANSLATIONS)) {
    assert.deepEqual(Object.keys(table).sort(), english, code);
    for (const [key, value] of Object.entries(table))
      assert.ok(String(value).trim(), `${code}.${key} is empty`);
  }
});

test("runtime errors are shown in the user's language, with English kept for logs", () => {
  const fs = require("node:fs"), path = require("node:path");
  const { TRANSLATIONS } = require("../dist/ui/translations");
  const { CodedError, describeError } = require("../dist/core/errors");
  const { validateHeaders } = require("../dist/core/headers");
  const { localTarget } = require("../dist/core/network");
  const fr = (key) => TRANSLATIONS.fr[key];

  // Every code an error can carry has a translation, with the same {n} slots.
  const source = fs.readFileSync(path.join(__dirname, "../src/core/errors.ts"), "utf8");
  const codes = [...source.match(/export type ErrorCode =([^;]+);/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  assert.ok(codes.length >= 10);
  for (const code of [...codes, "errPortInUse", "errPortDenied"])
    for (const [language, table] of Object.entries(TRANSLATIONS)) {
      assert.ok(table[code], `${language}.${code} is missing`);
      const slots = (text) => (text.match(/\{\d+\}/g) || []).sort().join();
      assert.equal(slots(table[code]), slots(TRANSLATIONS.en[code]), `${language}.${code}`);
    }

  let error;
  try { validateHeaders({ "Bad Header": "x" }); } catch (e) { error = e; }
  assert.ok(error instanceof CodedError);
  assert.equal(error.message, "Invalid response header: Bad Header");
  assert.equal(String(error), "Error: Invalid response header: Bad Header");
  assert.equal(describeError(error, fr), "En-tête de réponse invalide : Bad Header");

  assert.throws(() => localTarget("http://example.com"), (e) =>
    describeError(e, fr) === TRANSLATIONS.fr.errUpstreamNotLocal);

  const busy = Object.assign(new Error("listen EADDRINUSE"), { code: "EADDRINUSE", syscall: "listen", port: 5500 });
  assert.equal(describeError(busy, fr), TRANSLATIONS.fr.errPortInUse.replace("{0}", "5500"));
  assert.equal(describeError(new Error("Something else"), fr), "Something else");
  assert.equal(describeError("plain text", fr), "plain text");
});
