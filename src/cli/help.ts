export const USAGE = `Live Server Speed Edition — command line mode

Usage:
  live-server-se [folder] [options]
  live-server-se init [folder] [options] [--force]
  live-server-se install-extension [--editor <name>] [--vsix <file>]

Serves [folder] (default: current folder) with live reload, without VS Code.
Press Ctrl+C to stop. init saves the folder and options to live-server-se.json
(see live-server-se init --help). install-extension installs or updates the
VS Code extension (see live-server-se install-extension --help).

Server:
  -p, --port <n>         Port to listen on (default 5500, 0 = any free port)
      --host <address>   Address to bind (default 127.0.0.1)
      --lan              Listen on the local network (0.0.0.0) with a private
                         access token in the printed URL
  -e, --entry <file>     Page to open, relative to the folder (default index.html)
      --https            Serve over HTTPS (self-signed unless --cert/--key)
      --cert <file>      TLS certificate (PEM), with --key
      --key <file>       TLS private key (PEM), with --cert
      --header "K: V"    Add a response header (repeatable)
      --no-spa           Return 404 instead of index.html for unknown routes
      --api <p=url>      Forward a path prefix to a localhost backend, keeping
                         the prefix (repeatable, e.g. /api=http://localhost:3000)
      --api-strip <p=url>
                         Same, but remove the prefix before forwarding
      --inject <file>    Add a CSS or JS file from the served folder to every
                         page (repeatable, comma separated)

Runtimes (default: static files):
      --php              Run PHP files through the PHP built-in server
      --php-path <bin>   PHP executable (default "php")
      --proxy <url>      Put live reload in front of a localhost server you run
      --script <name>    Run a package.json script (e.g. dev), needs --upstream
      --upstream <url>   Localhost URL the script serves (e.g. http://localhost:5173)
      --pm <name>        npm, pnpm, yarn or bun (default npm)

Reload:
      --ignore <glob>    Ignore paths for reload (repeatable, comma separated)
      --ext <list>       Only reload for these extensions (e.g. html,css,js)
      --debounce <ms>    Wait before reloading (default 50)
      --poll             Use polling (network drives, WSL, containers)
      --no-watch         Do not watch files

Config:
      --config <file>    Read options from a JSON file (command line options win)
      --no-config        Ignore live-server-se.json in the current folder
                         (read by default; it cannot set script, php-path or pm)

Output:
  -o, --open             Open the default browser (default)
      --no-open          Do not open a browser (for scripts and AI agents)
      --json             Print one JSON line per event on stdout
      --log-requests     Log every request
      --console          Forward the page's console.log/info/warn/error and
                         uncaught errors (JSON: "console" events)
  -q, --quiet            Only print the URL and errors
  -v, --version          Print the version
  -h, --help             Print this help

Examples:
  live-server-se
  live-server-se ./site --port 8080 --no-open
  live-server-se --port 0 --no-open --json      # agents: read the "url" field
  live-server-se . --php
  live-server-se . --script dev --upstream http://localhost:5173
  live-server-se . --api /api=http://localhost:3000 --console
  live-server-se init ./site --port 8080 --no-open
  live-server-se --config live-server-se.json
  live-server-se install-extension
`;
