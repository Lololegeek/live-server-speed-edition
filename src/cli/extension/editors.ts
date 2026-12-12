/** Editors whose command line can install a VS Code extension. */
export interface Editor {
  /** Value of --editor. */
  id: string;
  label: string;
  /** Command looked up on PATH. */
  command: string;
  /**
   * Usual install places of that command, per platform, as path segments.
   * A segment starting with "$" is an environment variable; "~" is the home folder.
   */
  locations: Partial<Record<NodeJS.Platform, string[][]>>;
}

const mac = (app: string, bin: string) => [
  ["/Applications", `${app}.app`, "Contents", "Resources", "app", "bin", bin],
  [
    "~",
    "Applications",
    `${app}.app`,
    "Contents",
    "Resources",
    "app",
    "bin",
    bin,
  ],
];

export const EDITORS: Editor[] = [
  {
    id: "code",
    label: "VS Code",
    command: "code",
    locations: {
      win32: [
        ["$LOCALAPPDATA", "Programs", "Microsoft VS Code", "bin", "code.cmd"],
        ["$ProgramFiles", "Microsoft VS Code", "bin", "code.cmd"],
      ],
      darwin: mac("Visual Studio Code", "code"),
      linux: [
        ["/usr", "bin", "code"],
        ["/snap", "bin", "code"],
        ["/usr", "share", "code", "bin", "code"],
      ],
    },
  },
  {
    id: "code-insiders",
    label: "VS Code Insiders",
    command: "code-insiders",
    locations: {
      win32: [
        [
          "$LOCALAPPDATA",
          "Programs",
          "Microsoft VS Code Insiders",
          "bin",
          "code-insiders.cmd",
        ],
        [
          "$ProgramFiles",
          "Microsoft VS Code Insiders",
          "bin",
          "code-insiders.cmd",
        ],
      ],
      darwin: mac("Visual Studio Code - Insiders", "code"),
      linux: [
        ["/usr", "bin", "code-insiders"],
        ["/snap", "bin", "code-insiders"],
      ],
    },
  },
  {
    id: "cursor",
    label: "Cursor",
    command: "cursor",
    locations: {
      win32: [
        [
          "$LOCALAPPDATA",
          "Programs",
          "cursor",
          "resources",
          "app",
          "bin",
          "cursor.cmd",
        ],
      ],
      darwin: mac("Cursor", "cursor"),
      linux: [["/usr", "bin", "cursor"]],
    },
  },
  {
    id: "codium",
    label: "VSCodium",
    command: "codium",
    locations: {
      win32: [["$LOCALAPPDATA", "Programs", "VSCodium", "bin", "codium.cmd"]],
      darwin: mac("VSCodium", "codium"),
      linux: [
        ["/usr", "bin", "codium"],
        ["/snap", "bin", "codium"],
      ],
    },
  },
];

export function editorById(id: string): Editor | undefined {
  return EDITORS.find((e) => e.id === id);
}
