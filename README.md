<p align="center">
  <img alt="Live Server Speed Edition logo" src="icon.png" width="180">
</p>

# Live Server Speed Edition 1.3.1

Local previews for static HTML, PHP and JavaScript/TypeScript development servers, with live editing, browser previews and a VS Code WebView.

<p align="center">
  <a href="https://lololegeek.github.io/live-server-speed-edition/"><img alt="Website" src="https://img.shields.io/badge/Website-Live%20Server%20SE-2563eb?style=for-the-badge&logo=githubpages&logoColor=white"></a>
  <a href="https://lololegeek.github.io/live-server-speed-edition/docs/"><img alt="Documentation" src="https://img.shields.io/badge/Docs-Read%20the%20guide-0f172a?style=for-the-badge&logo=readthedocs&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=Lololegeek.live-server-speed-edition"><img alt="VS Code Marketplace" src="https://img.shields.io/badge/VS%20Code-Marketplace-007acc"></a>
  <a href="https://www.npmjs.com/package/live-server-se"><img alt="npm" src="https://img.shields.io/npm/v/live-server-se?label=npm%20live-server-se&logo=npm"></a>
</p>

> **Website and documentation: [lololegeek.github.io/live-server-speed-edition](https://lololegeek.github.io/live-server-speed-edition/)**  
> Guides for the extension, the CLI and AI agents, every option, and a searchable FAQ.

<p align="center">
  <img alt="Typing in index.html and watching the WebView preview update without saving" src="reload.gif" width="800">
</p>

## Highlights

- **Live editing without saving:** HTML and JavaScript changes reload the page as you type, and CSS changes are swapped in without losing page state.
- **Any local project:** static sites, PHP, framework dev servers (Vite, Next, Nuxt, Astro, SvelteKit and more) or a server that is already running.
- **Preview where you want:** a VS Code WebView with phone, tablet and desktop sizes, or your usual browser.
- **Test on your phone:** share on the local network with a QR code and a private access link.
- **HTTPS, API proxy and console forwarding** for previews that behave like the real thing.
- **Several servers at once,** with saved launch profiles per workspace.
- **A command line too:** `live-server-se` on npm for terminals, scripts and AI coding agents.
- **Ten languages** for the extension's interface.

## Contents

- [Install](#install)
- [Start a preview](#start-a-preview)
- [Lite mode and visible buttons](#lite-mode-and-visible-buttons)
- [Live editing and reload](#live-editing-and-reload)
- [Sessions, profiles and responsive previews](#sessions-profiles-and-responsive-previews)
- [WebView file information](#webview-file-information)
- [Access and HTTPS](#access-and-https)
- [Command line (CLI)](#command-line-cli)
- [Settings](#settings)
- [Development](#development)
- [Feedback and contributing](#feedback-and-contributing)

## Install

**VS Code extension:** install it from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=Lololegeek.live-server-speed-edition), search for **Live Server Speed Edition** in the Extensions view, or run:

```sh
code --install-extension Lololegeek.live-server-speed-edition
```

**Command line:** `npm install -g live-server-se` puts the `live-server-se` command on your PATH (Node.js 18 or newer). See [Command line (CLI)](#command-line-cli).

The [installation guide](https://lololegeek.github.io/live-server-speed-edition/docs/installation/) covers every option, including running the CLI from a clone or from the installed extension.

## Start a preview

Open a trusted workspace and click **Start Live Server SE** (`Ctrl+Alt+L`, or `Cmd+Alt+L` on macOS). Choose the runtime, public port, access scope, HTTP/HTTPS and preview window. Right-click HTML or PHP files to reuse your last parameters or choose new ones.

![Choosing a port, opening the preview in VS Code, then stopping the server](setup.gif)

| Mode | What runs | Unsaved edits |
| --- | --- | --- |
| Static | Built-in HTTP server | HTML, CSS and JS buffers are served directly from the editor |
| PHP | Your installed PHP CLI, behind the preview server | Editor buffers are written to an isolated temporary project copy, then PHP executes that copy |
| Framework | An existing package.json script using npm, pnpm, yarn or Bun | The development server runs against an isolated temporary copy; its compiler/HMR sees editor changes |
| Attach | An already running localhost HTTP(S) server | Its own save/watch behavior; the extension cannot inject editor buffers into an external process |

PHP must be installed separately. Set `liveServerSpeed.phpPath` if `php` is not on PATH. JavaScript/TypeScript framework dependencies must already be installed. No runtimes or dependencies are downloaded automatically.

Detected projects include React, Vue, Angular, Vite, Svelte/SvelteKit, Next, Nuxt, Astro, Solid, Preact, Remix/React Router, Qwik, PHP and static sites. The generic script runner also works with other tools that expose a local HTTP development server. TS/TSX, JSX, Vue and Svelte compilation is performed by your project's toolchain. Static mode serves existing files/builds; it does not compile framework source files.

For framework mode, enter the script name and the URL that the script actually listens on. For example, use a `dev` script configured for `http://127.0.0.1:5173`. The extension checks that this port is free and waits up to 60 seconds for startup. Framework WebSocket upgrades are forwarded so native HMR can work through the preview URL. Use **Attach** if the process already runs.

## Lite mode and visible buttons

Set `liveServerSpeed.interfaceMode` to `lite` for a one-click Start/Stop workflow. The first launch infers the current workspace/file and runtime. HTML opens directly, PHP uses the PHP runtime, and a detected development script uses framework mode. The initial preview uses localhost HTTP and `defaultPreview`; set `upstreamUrl` to your framework's actual address before using its first Lite launch. Subsequent launches reuse that workspace's last parameters. **Configure Server...** opens the full setup at any time, and **Quick Start** is also available in Full mode.

Lite hides auxiliary status buttons. Full mode provides independent `showStartButton`, `showQrButton`, `showReopenButton` and `showCopyUrlButton` settings. They take effect immediately; commands and shortcuts remain available even if all buttons are hidden. Lite is an interface mode in the same extension, not a separate Marketplace package.

## Live editing and reload

With `liveServerSpeed.liveEditing` enabled (default), changes are sent after editor updates without requiring Save. HTML/JS changes trigger reload, and stylesheet changes replace stylesheet URLs while preserving the page. Scroll position, the values you typed into form fields and the focused field are restored after full reloads when session storage is available. PHP needs actual execution; frameworks need actual compilation. Updates therefore include that runtime's execution/build time and are not guaranteed to be instantaneous.

PHP and framework modes create a temporary copy when started. Changes in the source workspace are synchronized to it, and unsaved editor buffers override their files in that copy. Original files are not overwritten. Stop/restart removes the copy. JavaScript dependencies are linked from installed `node_modules`; PHP `vendor` dependencies are copied so Composer autoload paths stay inside the live copy. Other project symlinks are skipped and logged. Very large projects can take time to copy. Absolute project paths, monorepo packages outside the selected workspace, native addons, custom framework security policies and tools that resolve workspace dependencies through real symlinks may need live editing disabled. PHP applications that write data do so in the temporary copy while this mode is enabled.

Managed frameworks use their own HMR by default (`nativeHmr: true`), avoiding a second full reload watcher that would discard application state. Set it to false for a framework without HMR. HTTP request logging is opt-in (`requestLogging`) to avoid formatting/output work on every asset request. Temporary copies use bounded batches and copy-on-write filesystem copies where supported, with normal copies as a fallback. Pending editor writes are grouped by file; duplicate contents are not written again.

The dedicated **Instant Preview** command opens an unsaved HTML buffer on an ephemeral localhost port. Its CSS and JavaScript editor buffers are also served without saving. This preview preserves normal document structure, resource URLs, module scripts, fonts, images and fetch requests.

![Instant Preview of an unsaved HTML file](instantreload.gif)

## Sessions, profiles and responsive previews

Use **Live Server: Save Launch Profile** after configuring a server. **Launch Profile** restores its runtime, root, port, network access and preview destination. Profiles are stored in VS Code workspace state; **Delete Launch Profile** removes one. Configure different ports to run multiple servers simultaneously. **Manage Server Sessions** selects a server and offers preview, logs, stop, restart and URL actions; **Stop All Servers** closes every session. Status buttons operate on the selected session. Edits are forwarded to every matching active session.

The configuration wizard has Back buttons and remembers values while navigating. Its first step accepts a project subfolder, enabling package selection in monorepos. Install dependencies and select a distinct development port for each framework package. Wizard labels support all ten extension languages; some runtime diagnostics and newer management controls remain in English.

WebView previews include phone/tablet/desktop sizes, custom width/height, rotation and reload. These resize the CSS viewport; they do not emulate mobile browser engines, touch hardware or device pixel ratios.

Enable `liveServerSpeed.browserConsole` before launch to forward console log/info/warn/error and uncaught JavaScript errors to the session's Output channel. Delivery requires the injected client and its WebSocket connection; CSP restrictions can prevent it. Messages are truncated to 4,000 characters and limited to 20 per second per connection. HTTP failures are logged automatically; full request logging remains optional.

LAN previews require the private URL or QR code by default (`protectLAN`). Opening it exchanges a random per-session token for an HttpOnly session cookie. Restarting invalidates the old access URL. Use HTTPS for encrypted LAN traffic. HTTP cookies can be blocked in cross-site WebView iframes; open the private URL in a browser when this occurs. The token is a bearer credential: anyone with it can access that session. Localhost-only previews do not require this token.

HTTP API prefixes can target local backends, forwarding methods, request bodies and queries without HTML injection:

```json
"liveServerSpeed.apiProxy": [
  { "prefix": "/api", "target": "http://127.0.0.1:3000", "stripPrefix": true }
]
```

Here `/api/users?q=1` reaches `/users?q=1`. The longest matching path prefix wins. Targets must be localhost HTTP/HTTPS origins without a path. API WebSocket route forwarding is not included; framework HMR forwarding remains available. Restart affected sessions after changing server settings.

Use **Select Injected CSS/JS Files** to choose additional workspace files for preview-only styles/scripts; **Clear Injected CSS/JS Files** removes the selection. Restart affected sessions to apply it. Original page files are not modified. The existing CSP is preserved, so restrictive policies can block injection.

## WebView file information

Inside the WebView, download links show a file information card with filename, size (when the server provides Content-Length), and media type. The injected client checks link headers using **HEAD**; it does not request the file body. The card has no download button. Recognized download extensions, the HTML `download` attribute and Content-Disposition attachments are handled. Remote servers may not permit metadata checks; unknown values are displayed as unknown.

This applies to ordinary links in pages where the reload client is allowed to run. Downloads initiated directly by custom JavaScript, forms, browser APIs, or pages whose CSP blocks the injected client are not intercepted. Browser mode retains normal browser download behavior.

## Access and HTTPS

Choose **Localhost only** for local previews or **Local network** for phone testing. The QR button generates its image locally, without a CDN or internet connection. **Copy URL** copies the current entry URL. Network previews expose the served directory to devices able to reach the chosen port; file paths outside that root, hidden paths, dependency directories and symlink escapes are blocked by the static server. Upstream framework servers keep their own route and filesystem rules.

HTTPS accepts a configured certificate/key pair or generates a cached self-signed certificate for localhost. Browsers may require accepting that certificate; the WebView may reject it. For HTTPS WebView/mobile testing, supply a certificate trusted by the client and valid for the URL you use. Content Security Policy from upstream applications is preserved; restrictive policies can block injected reload code.

## Command line (CLI)

The same server runs without VS Code, for terminals, scripts and AI coding agents. It is published on npm as [`live-server-se`](https://www.npmjs.com/package/live-server-se) and needs Node.js 18 or newer.

**Recommended: install it globally.** The command is then on your PATH, starts at once from any folder and stays on the version you installed until you run the same command again to update it.

```sh
npm install -g live-server-se
live-server-se --version
```

**npx is for a quick try.** `npx live-server-se` downloads the package into npm's cache, asks you to confirm the first time and starts more slowly. In scripts and CI, write `npx --yes live-server-se` so it never waits for that question.

`live-server-se install-extension` installs or updates the VS Code extension through the editor's own `code --install-extension`. It finds VS Code, VS Code Insiders, Cursor or VSCodium on PATH or in their usual install folders; pick one with `--editor`, or install a downloaded file with `--vsix <file>`.

If the extension is installed, the CLI is also inside it: `node <extensions folder>/lololegeek.live-server-speed-edition-<version>/dist/cli.js`. From a clone, `npm ci`, `npm run bundle` and `npm link` build it and put it on your PATH.

```sh
live-server-se                                   # serve the current folder on port 5500 and open the browser
live-server-se ./site --port 8080 --no-open
live-server-se . --php                           # PHP built-in server behind live reload
live-server-se . --proxy http://localhost:3000   # live reload in front of your own localhost server
live-server-se . --script dev --upstream http://localhost:5173
```

Run `live-server-se --help` for every option: `--port` (0 picks a free port), `--host`, `--lan` (local network with a private access token), `--entry`, `--https` with optional `--cert`/`--key`, `--header`, `--no-spa`, `--ignore`, `--ext`, `--debounce`, `--poll`, `--no-watch`, `--log-requests`, `--quiet` and `--json`. `--api /api=http://localhost:3000` forwards a path prefix to a local backend (`--api-strip` removes the prefix first), `--inject file.css` adds a CSS or JS file from the served folder to every page, and `--console` prints the page's console messages and uncaught errors. Options you always use can live in a `live-server-se.json` file in the folder you run the command from; command line options win over it. `live-server-se init` followed by your usual options writes that file for you. Self-signed certificates are cached in `~/.live-server-se/certs`. Ctrl+C or a termination signal stops the server and any process it started.

For agents and scripts, use `--no-open --json`: stdout then carries one JSON object per line, and the first `ready` event holds the URL.

```sh
live-server-se --port 0 --no-open --json
{"event":"ready","time":"…","url":"http://127.0.0.1:41234/index.html","root":"/work/site","mode":"static"}
```

Without `--json`, the URL is the only line on stdout and logs go to stderr. The exit code is 1 when the server cannot start, for example when the port is taken.

Full CLI documentation, with every option and a guide for AI agents: [lololegeek.github.io/live-server-speed-edition/docs/cli/](https://lololegeek.github.io/live-server-speed-edition/docs/cli/).

## Settings

| Setting (`liveServerSpeed.*`) | Purpose |
| --- | --- |
| `interfaceMode` | Full setup or Lite one-click workflow |
| `showStartButton`, `showQrButton`, `showReopenButton`, `showCopyUrlButton` | Status button visibility |
| `defaultPreview`, `liteRuntime` | Initial Lite preview and runtime |
| `nativeHmr`, `requestLogging` | Framework HMR preference and opt-in request logs |
| `port` | Public preview port, default 5500 |
| `serverRoot`, `entryFile` | Served directory and entry path, relative to that directory |
| `liveEditing` | Reflect unsaved editor buffers |
| `frameworkMode` | Auto-select existing static build output, or serve the configured root |
| `packageManager`, `upstreamUrl` | Managed framework command and its local URL |
| `phpPath` | PHP CLI executable |
| `spaFallback` | Serve root index.html for extensionless HTML routes |
| `debounceTime` | File watcher batching delay |
| `usePolling` | Compatibility fallback when native filesystem events fail |
| `ignoredPaths`, `reloadExtensions` | Watcher exclusions and file type filters |
| `headers` | Additional response headers |
| `httpsCertPath`, `httpsKeyPath` | Custom TLS certificate/key |
| `language` | Auto, English, French, Spanish, German, Italian, Portuguese, Japanese, Chinese, Korean or Russian for translated status text and existing messages. Some runtime diagnostics and management controls remain in English. |

Commands include Start/Stop, Restart, Reuse Last Parameters, Instant Preview, Reopen WebView, QR, Copy URL, Detect Web Project, Show Logs and Settings. Last launch parameters persist per workspace. Multiple workspace folders are selected explicitly or inferred from the clicked file. One preview is managed per VS Code window.

Every setting and command is explained on the [documentation site](https://lololegeek.github.io/live-server-speed-edition/docs/extension/settings/).

## Development

```sh
npm ci
npm test
npm run package
```

Tests cover static routing, traversal/symlink protection, WebSockets, watcher cleanup, port collisions, HEAD metadata, framework HMR proxying, live editing copies, PHP execution (requires PHP CLI), and Vite React TSX transforms. CI runs on Windows/Linux with Node 20/22 and PHP 8.3 and packages a VSIX artifact.

The code is divided into commands, command line (`src/cli`), configuration, lifecycle, networking/path validation, static gateway, reload client, proxying, TLS, process supervision, temporary live editing copies and UI modules.

### Performance measurement

Run `npm run benchmark` for a synthetic 1,001-file copy and 201 editor updates. It reports elapsed time and actual buffer writes; results depend on the filesystem and computer. Automated tests verify that a burst for one file is coalesced and identical subsequent contents are skipped, without modifying the original file.

## Feedback and contributing

Found a bug or have an idea? [Open an issue](https://github.com/Lololegeek/live-server-speed-edition/issues). Pull requests are welcome; the [Development](#development) section shows how to build and test the extension. Guides and the FAQ live on the [website](https://lololegeek.github.io/live-server-speed-edition/).

## License

MIT — [Lololegeek](https://github.com/Lololegeek).
