# live-server-se

Live Server Speed Edition from the command line. A local server with live reload for static sites, PHP and JavaScript dev servers, without VS Code. It is the same server as the [VS Code extension](https://marketplace.visualstudio.com/items?itemName=Lololegeek.live-server-speed-edition).

```bash
npm install -g live-server-se   # recommended
live-server-se                  # serve the current folder on http://127.0.0.1:5500
```

A global install puts the command on your PATH, starts at once from any folder and stays on the version you installed until you install again. `npx --yes live-server-se` works for a quick try or in CI, but downloads the package to npm's cache and starts more slowly.

Node.js 18 or newer. The package has no dependencies.

## Install the VS Code extension

```bash
live-server-se install-extension                        # VS Code, Insiders, Cursor or VSCodium
live-server-se install-extension --editor cursor --vsix ./live-server-speed-edition-1.3.0.vsix
```

It runs the editor's own `--install-extension`, and finds the editor on PATH or in its usual install folder.

## Examples

```bash
live-server-se ./site --port 8080 --no-open
live-server-se . --php
live-server-se . --script dev --upstream http://localhost:5173
live-server-se ./src --proxy http://localhost:8000
live-server-se . --lan --https
```

## For scripts and AI agents

```bash
live-server-se . --port 0 --no-open --json
```

The first line on stdout is a `ready` event with the `url` to load. Edits reload the page by themselves. Send SIGTERM to stop the server, which then prints a `stopped` event.

## Options

| Option                                                | What it does                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------ |
| `-p, --port <n>`                                      | Port to listen on (default 5500, 0 = any free port)                |
| `--host <address>`                                    | Address to bind (default 127.0.0.1)                                |
| `--lan`                                               | Listen on the local network with a private access token in the URL |
| `-e, --entry <file>`                                  | Page to open (default index.html)                                  |
| `--https`, `--cert <file>`, `--key <file>`            | Serve over HTTPS, self-signed unless you give a certificate        |
| `--header "K: V"`                                     | Add a response header (repeatable)                                 |
| `--no-spa`                                            | Return 404 instead of index.html for unknown routes                |
| `--php`, `--php-path <bin>`                           | Run PHP files through the PHP built-in server                      |
| `--proxy <url>`                                       | Put live reload in front of a localhost server you run             |
| `--script <name>`, `--upstream <url>`, `--pm <name>`  | Run a package.json script and proxy it (npm, pnpm, yarn or bun)    |
| `--ignore <glob>`, `--ext <list>`                     | Choose which changes reload the page                               |
| `--debounce <ms>`, `--poll`, `--no-watch`             | Tune or turn off file watching                                     |
| `--open`, `--no-open`                                 | Open the default browser or not                                    |
| `--json`, `--log-requests`, `-q, --quiet`             | Output for scripts, request logs, or only the URL and errors       |
| `-v, --version`, `-h, --help`                         | Version and full help                                              |
| `install-extension [--editor <name>] [--vsix <file>]` | Install or update the VS Code extension                            |

Full documentation: https://lololegeek.github.io/live-server-speed-edition/docs/cli/

## License

MIT
