import * as fs from "fs";
import * as path from "path";

/**
 * Finds the extension folder from wherever the CLI runs: dist/cli/index.js
 * (tsc), dist/cli.js (bundle) or an installed VSIX all sit below it.
 */
export function packageRoot(start = __dirname): string {
  let dir = start;
  for (;;) {
    if (fs.existsSync(path.join(dir, "media", "reload.js"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir)
      throw new Error(
        "Cannot find the media folder of Live Server Speed Edition.",
      );
    dir = parent;
  }
}

export function mediaFolder(root = packageRoot()): string {
  return path.join(root, "media");
}

export function version(root = packageRoot()): string {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
      .version;
  } catch {
    return "unknown";
  }
}
