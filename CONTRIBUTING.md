# Contributing to Live Server Speed Edition

Thanks for helping! Bug reports, ideas and pull requests are all welcome.

## Report a bug or suggest an idea

Open an [issue](https://github.com/Lololegeek/live-server-speed-edition/issues/new/choose) and pick a template. For a bug, the version, your OS, the runtime (static, PHP, framework script or attach) and the **Live Server SE** output (**Show Logs**) help the most. Check the [FAQ](https://lololegeek.github.io/live-server-speed-edition/docs/) first: many questions about HTTPS, LAN access and frameworks are answered there.

## Set up the project

You need [Node.js](https://nodejs.org) 20 or newer and [VS Code](https://code.visualstudio.com). PHP 8 is only needed to run the PHP tests.

```sh
git clone https://github.com/Lololegeek/live-server-speed-edition.git
cd live-server-speed-edition
npm ci
npm test
```

## Run the extension

Open the folder in VS Code and press **F5** (**Run Extension**). It bundles the code with esbuild and opens a new VS Code window with your build of the extension. Open any web project there and start a preview.

## Run the CLI from your clone

```sh
npm run bundle
node dist/cli.js --help
npm link            # optional: puts live-server-se on your PATH
```

## Project layout

| Folder                                                   | What lives there                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/server`                                             | HTTP gateway, live reload WebSocket, proxying, access tokens, TLS, file watch |
| `src/runtime`                                            | Launching static, PHP, framework and attached servers, live editing copies    |
| `src/core`                                               | Configuration, paths, networking and shared types                             |
| `src/cli`                                                | The `live-server-se` command line                                             |
| `src/commands`, `src/ui`, `src/sessions`, `src/profiles` | VS Code commands, wizard, translations, sessions                              |
| `media`                                                  | The reload client injected into pages and the PHP router                      |
| `test`                                                   | Node test runner suites (`npm test`)                                          |
| `website`                                                | The documentation site (Next.js + Fumadocs), deployed to GitHub Pages         |
| `packages/cli`                                           | The npm package `live-server-se`                                              |

## Work on the website

```sh
cd website
npm ci
npm run dev
```

The CLI help shown on the site is copied from `src/cli/help.ts` when the site builds, so edit it there.

## Pull requests

- Keep one change per pull request and add a test when you fix a bug or add an option.
- Run `npm test` before you push. CI runs it on Windows and Linux with Node 20 and 22.
- Add a line under `## Unreleased` in `CHANGELOG.md` for anything users will notice.
- New user-facing text goes through `src/ui/i18n.ts` so it can be translated.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
