import * as vscode from "vscode";
import { t } from "../ui/i18n";
import * as fs from "fs";
import { Launch } from "../core/types";
export class Profiles {
  constructor(private state: vscode.Memento) {}
  private get entries() {
    return this.state.get<Record<string, Launch>>("launchProfiles", {});
  }
  async save(spec?: Launch) {
    if (!spec)
      throw new Error(t("profileNeedsLaunch"));
    const name = await vscode.window.showInputBox({
      prompt: t("profileName"),
      validateInput: (v) => (v.trim() ? undefined : t("profileNameRequired")),
    });
    if (!name) return;
    const entries = this.entries;
    Object.defineProperty(entries, name.trim(), {
      value: { ...spec },
      enumerable: true,
      configurable: true,
      writable: true,
    });
    await this.state.update("launchProfiles", entries);
  }
  async pick(remove = false): Promise<Launch | undefined> {
    const entries = this.entries;
    const name = await vscode.window.showQuickPick(Object.keys(entries), {
      placeHolder: remove ? t("profileDelete") : t("profileLaunch"),
    });
    if (!name) return;
    if (remove) {
      delete entries[name];
      await this.state.update("launchProfiles", entries);
      return;
    }
    const spec = entries[name];
    if (!fs.existsSync(spec.workspace) || !fs.existsSync(spec.root))
      throw new Error(t("profileMissingFolder"));
    return { ...spec };
  }
}
