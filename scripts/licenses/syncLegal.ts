/**
 * Copies OpenWars' licence documents into resources/legal/, which the game
 * ships (the Open Source Licences page shows them, offline and on Poki too).
 *
 *   npx tsx scripts/licenses/syncLegal.ts           copy
 *   npx tsx scripts/licenses/syncLegal.ts --check   fail if a copy is stale
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "..");

/** Root document -> its copy under resources/legal/. */
export const LEGAL_COPIES: ReadonlyArray<readonly [string, string]> = [
  ["LICENSE", "LICENSE.txt"],
  ["NOTICE", "NOTICE.txt"],
  ["LICENSE-ASSETS", "LICENSE-ASSETS.txt"],
  ["THIRD_PARTY_NOTICES.md", "THIRD_PARTY_NOTICES.md"],
  ["CREDITS.md", "CREDITS.md"],
];

export function staleLegalCopies(): string[] {
  return LEGAL_COPIES.filter(([from, to]) => {
    const dest = path.join(ROOT, "resources", "legal", to);
    return (
      !fs.existsSync(dest) ||
      fs.readFileSync(dest, "utf8") !==
        fs.readFileSync(path.join(ROOT, from), "utf8")
    );
  }).map(([from, to]) => `resources/legal/${to} differs from ${from}`);
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  if (process.argv.includes("--check")) {
    const stale = staleLegalCopies();
    for (const s of stale)
      console.error(`${s}: run npx tsx scripts/licenses/syncLegal.ts`);
    if (stale.length > 0) process.exit(1);
    console.log("Legal copies OK.");
  } else {
    fs.mkdirSync(path.join(ROOT, "resources", "legal"), { recursive: true });
    for (const [from, to] of LEGAL_COPIES) {
      fs.copyFileSync(
        path.join(ROOT, from),
        path.join(ROOT, "resources", "legal", to),
      );
    }
    console.log(`Copied ${LEGAL_COPIES.length} documents to resources/legal/.`);
  }
}
