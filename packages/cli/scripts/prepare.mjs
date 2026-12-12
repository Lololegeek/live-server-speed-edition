// Copies the bundled CLI, its media files and the license from the repository
// root into this package. Run `npm run bundle` at the root first.
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const root = (path) =>
  fileURLToPath(new URL(`../../../${path}`, import.meta.url));

if (!existsSync(root("dist/cli.js"))) {
  throw new Error(
    'dist/cli.js is missing. Run "npm run bundle" at the repository root first.',
  );
}

const rootVersion = JSON.parse(
  readFileSync(root("package.json"), "utf8"),
).version;
const ownVersion = JSON.parse(
  readFileSync(here("package.json"), "utf8"),
).version;
if (rootVersion !== ownVersion) {
  throw new Error(
    `Version mismatch: extension ${rootVersion}, CLI package ${ownVersion}.`,
  );
}

mkdirSync(here("dist"), { recursive: true });
copyFileSync(root("dist/cli.js"), here("dist/cli.js"));
cpSync(root("media"), here("media"), { recursive: true });
copyFileSync(root("LICENSE"), here("LICENSE"));
console.log(`Prepared live-server-se ${ownVersion}.`);
