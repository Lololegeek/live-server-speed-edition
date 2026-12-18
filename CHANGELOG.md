# Changelog

## Unreleased

### Added

- CLI: `--api` and `--api-strip` forward a path prefix to a localhost backend, like the extension's `apiProxy` setting.
- CLI: `--inject` adds CSS or JS files from the served folder to every page.
- CLI: `--console` prints the page's console messages and uncaught errors; with `--json` they arrive as `console` events with `level` and `message`.
- CLI: `live-server-se.json` in the current folder, or a file passed with `--config`, holds default options; command line options win, and `--no-config` ignores the file. A file found by itself cannot set `script`, `php-path` or `pm`.
- CLI: `live-server-se init [folder] [options]` writes those options to `live-server-se.json` (`--force` replaces an existing file).
- Extension: VS Code completes and checks `live-server-se.json` with the new JSON schema in `schemas/`.
- Live reload keeps the values typed into form fields and the focused field, as it already kept the scroll position. A field resets when the edit changed its default. Password, file, hidden and card number fields are never kept, and `data-live-server-se-ignore` leaves out a field or a form.

### Changed

- Session management, launch profiles, injected file prompts, extension errors and the WebView file information panel now follow the extension language in all ten supported languages.
- Errors from the server runtime (busy or forbidden port, development server not ready, invalid headers, API routes, injected files, server root or entry file) are shown in the extension language too. The logs and the CLI keep the English text.

## 1.3.1

### Added

- `live-server-se install-extension` installs or updates the VS Code extension through `code --install-extension`. It finds VS Code, VS Code Insiders, Cursor or VSCodium on PATH or in their usual install folders, and `--vsix` installs a downloaded file.

### Documentation

- The CLI is on npm as `live-server-se`; the docs and the website recommend `npm install -g live-server-se` and explain when npx fits.

## 1.3.0

This release incorporates the existing 1.3.0 work from PR #2 and replaces the duplicated preview implementation with shared modules.

### Lite and performance follow-up

- Full/Lite interface modes, one-click inferred/reused launch parameters and an explicit Configure Server command.
- Independent Start/Stop, QR, Reopen and Copy URL visibility settings, applied immediately.
- Per-file editor write coalescing, unchanged-buffer write suppression, bounded project copy batches and filesystem copy-on-write hints.
- Framework-native HMR by default without a duplicate reload watcher; HTTP request logs are opt-in.
- Synthetic performance benchmark and additional regression tests.
- Windows cmd invocation uses verbatim arguments; failed process startup includes recent process output.

### Added

- Command line mode (`live-server-se`): serves a folder outside VS Code with the same gateway and runtimes (static, PHP, proxy, package scripts), `--no-open` and `--json` output for scripts and AI agents.
- PHP CLI runtime with executable PHP responses and reload for PHP/HTML/CSS/JS edits.
- Unsaved live editing through an isolated temporary project copy for PHP and managed framework scripts.
- Generic npm/pnpm/Yarn/Bun development script runner, local upstream attachment and WebSocket HMR forwarding.
- Detection for React, Vue, Angular, Vite, Svelte, Next, Nuxt, Astro, Solid, Preact, Remix, Qwik and PHP.
- WebView download link metadata cards using HEAD requests, without requesting download bodies.
- Offline QR generation, Copy URL, persisted workspace launch parameters and explicit localhost/LAN access.
- Static editor-buffer preview with correct resource/module URLs, CSS replacement and scroll restoration.
- Windows/Linux CI and server/runtime regression coverage.

### Fixed

- TypeScript annotations embedded in browser JavaScript and inconsistent/deprecated WebView resource handling.
- Request path traversal and external symlink access in the static server.
- HTML injection for query strings and directory indexes; case-insensitive closing body tags.
- Leaked watchers/WebSocket clients and 10 ms polling; native events are now the default.
- Port collision/startup error propagation and awaited shutdown before restart.
- Prefix-based workspace containment checks, first-workspace assumptions and wrong entry URL resolution.
- Missing command registration, language changes resetting running status and CDN-dependent QR rendering.
- Static PHP source exposure and public-source templates incorrectly treated as compiled builds.

### Compatibility

- PHP must be installed separately; framework dependencies and scripts are supplied by the project.
- External server attachment follows that server's own save behavior.
- HTTPS WebViews require a client-trusted certificate. Restrictive upstream CSP can block injected reload code.
- File metadata interception covers ordinary links, not arbitrary script/form/browser-initiated downloads.
- A single server is managed per VS Code window. New setup/runtime prompts currently use English; existing status translations remain available.
