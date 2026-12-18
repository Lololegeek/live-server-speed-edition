# Release work and roadmap

The original main-branch roadmap is preserved below, with its current implementation status.

## Implemented in the 1.3.0 PR

- [x] Server logs panel (Output channel; per-request logging is opt-in).
- [x] Custom response headers.
- [x] Static/build previews, generic framework development scripts and HMR proxying. SSR is handled by the selected framework server, not by a new extension compiler.
- [x] Configurable status buttons and Full/Lite interface modes.
- [x] One-click Lite launch and explicit Configure Server command.
- [x] Local server for unsaved HTML preview, PHP runtime and framework live editing copies.
- [x] Bounded copy batches, coalesced editor writes and unchanged-content suppression.
- [x] Reproducible synthetic performance benchmark.

## Original main-branch ideas still open

- [x] Standalone CLI mode using the shared gateway/runtime modules (`live-server-se`).
- [x] Real Back navigation throughout the configuration wizard.
- [x] Optional custom CSS/JS injection with explicit file selection and CSP handling.
- [x] Multiple simultaneous server instances per VS Code window.
- [x] Configurable API proxy routes (the existing whole-server/HMR proxy is already implemented).

## Additional follow-ups

- [x] Translate setup wizard into all ten supported languages.
- [x] Translate session management, launch profiles, injection prompts, extension errors and the WebView file information panel.
- [x] Translate diagnostics thrown by the shared runtime (development server readiness, occupied upstream port, invalid settings, ports in use) in the extension; the CLI keeps English.
- [ ] Additional real framework/monorepo integration fixtures beyond Vite React TSX.
- [x] Progress/cancellation UI during initial copy and build readiness.
- [x] Restore browser state beyond scroll position (form values, focus and cursor).
- [ ] Optional device synchronization.
- [ ] Standalone GUI/EXE and optional browser companion extension.

- [x] Workspace launch profiles and session management.
- [x] Responsive viewport controls in WebView previews.
- [x] Browser console/error relay and automatic HTTP failure logs.
- [x] Private LAN access URLs with session cookies.
