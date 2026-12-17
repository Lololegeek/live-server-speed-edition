import * as vscode from "vscode";
import { t } from "../ui/i18n";
import { Controller } from "../core/controller";
import { Launch } from "../core/types";
const SESSION_ACTIONS = {
  open: "sessionOpenPreview",
  logs: "sessionShowLogs",
  stop: "sessionStop",
  restart: "sessionRestart",
  copy: "sessionCopyUrl",
} as const;
export class SessionManager implements vscode.Disposable {
  private sessions: Controller[];
  private selected: Controller;
  constructor(private context: vscode.ExtensionContext) {
    this.selected = new Controller(context);
    this.sessions = [this.selected];
  }
  get active() {
    return this.selected.active;
  }
  get starting() {
    return this.selected.starting;
  }
  get last() {
    return this.selected.last;
  }
  get output() {
    return this.selected.output;
  }
  log = (message: string) => this.selected.log(message);
  async start(spec: Launch) {
    const existing = this.sessions.find(
      (s) =>
        s.last?.workspace === spec.workspace &&
        s.last?.port === spec.port &&
        s.last?.mode === spec.mode,
    );
    const target =
      existing ||
      (!this.selected.active && !this.selected.starting
        ? this.selected
        : new Controller(this.context, false));
    if (!this.sessions.includes(target)) this.sessions.push(target);
    this.select(target);
    await target.start(spec);
  }
  private select(target: Controller) {
    for (const s of this.sessions) s.setVisible(s === target);
    this.selected = target;
  }
  async manage() {
    const pick = await vscode.window.showQuickPick(
      this.sessions.map((s, index) => ({
        label: `${s.active ? "$(radio-tower)" : "$(circle-outline)"} ${index + 1}: ${s.last?.mode || t("sessionServer")}`,
        description: s.last ? `${s.last.workspace} • ${s.last.port}` : "",
        session: s,
      })),
      { placeHolder: t("sessionPick") },
    );
    if (!pick) return;
    this.select(pick.session);
    const action = (
      await vscode.window.showQuickPick(
        (["open", "logs", "stop", "restart", "copy"] as const).map((id) => ({
          id,
          label: t(SESSION_ACTIONS[id]),
        })),
        { placeHolder: t("sessionAction") },
      )
    )?.id;
    if (action === "open") await this.reopen();
    if (action === "logs") this.output.show(true);
    if (action === "stop") await this.stop();
    if (action === "restart" && this.last)
      await this.selected.start(this.last);
    if (action === "copy") await this.copy();
  }
  stop() {
    return this.selected.stop();
  }
  async stopAll() {
    await Promise.all(this.sessions.map((s) => s.stop()));
  }
  reopen() {
    return this.selected.reopen();
  }
  showQr() {
    return this.selected.showQr();
  }
  copy() {
    return this.selected.copy();
  }
  render() {
    this.sessions.forEach((s) => s.render());
  }
  changed(file: string, content?: string) {
    this.sessions.forEach((s) => s.changed(file, content));
  }
  dispose() {
    this.sessions.forEach((s) => s.dispose());
  }
}
