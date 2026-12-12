// Fails unless the pushed tag (v1.2.3) matches this package's version.
import { readFileSync } from "node:fs";

const tag = process.env.GITHUB_REF_NAME ?? process.argv[2] ?? "";
const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
if (tag !== `v${version}`) {
  console.error(
    `Tag ${tag || "(none)"} does not match package version v${version}.`,
  );
  process.exit(1);
}
console.log(`Tag ${tag} matches.`);
