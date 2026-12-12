export const INSTALL_USAGE = `Install or update the Live Server Speed Edition extension

Usage:
  live-server-se install-extension [options]

Uses the editor's own command line (code --install-extension). Without
--editor, the first editor found is used, in this order: code,
code-insiders, cursor, codium. Editors are looked up on PATH, then in
their usual install folders.

Options:
      --editor <name>    code, code-insiders, cursor or codium
      --vsix <file>      Install this .vsix file instead of the Marketplace
                         version (for editors that use another marketplace)
  -h, --help             Print this help

Examples:
  live-server-se install-extension
  live-server-se install-extension --editor cursor --vsix ./live-server-speed-edition-1.3.0.vsix
`;
