import * as path from "path";
import { ArgsError } from "../args";
import { Editor, EDITORS, editorById } from "./editors";

export interface InstallArgs {
  editor?: Editor;
  vsix?: string;
  help: boolean;
}

const names = () => EDITORS.map((e) => e.id).join(", ");

export function parseInstallArgs(
  argv: string[],
  cwd = process.cwd(),
): InstallArgs {
  const out: InstallArgs = { help: false };
  for (let i = 0; i < argv.length; i++) {
    const raw = argv[i];
    const eq = raw.indexOf("=");
    const name = raw.startsWith("--") && eq > 0 ? raw.slice(0, eq) : raw;
    const inline = name === raw ? undefined : raw.slice(eq + 1);
    const value = () => {
      const v = inline ?? argv[++i];
      if (v === undefined || v === "")
        throw new ArgsError(`${name} needs a value.`);
      return v;
    };
    switch (name) {
      case "--editor": {
        const id = value();
        out.editor = editorById(id);
        if (!out.editor)
          throw new ArgsError(
            `Unknown editor "${id}". Use one of: ${names()}.`,
          );
        break;
      }
      case "--vsix": {
        const file = value();
        if (!file.toLowerCase().endsWith(".vsix"))
          throw new ArgsError(`--vsix expects a .vsix file, got "${file}".`);
        out.vsix = path.resolve(cwd, file);
        break;
      }
      case "-h":
      case "--help":
        out.help = true;
        break;
      default:
        throw new ArgsError(`Unknown option for install-extension: ${raw}.`);
    }
  }
  return out;
}
