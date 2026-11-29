/**
 * The licence of every file in resources/ (the assets OpenWars ships), and a
 * check that each one is accounted for.
 *
 *   npx tsx scripts/licenses/assets.ts        check (CI)
 *   npx tsx scripts/licenses/assets.ts --list print the inventory as a table
 *
 * A file is covered by the first rule that matches it. Files inherited from
 * OpenFrontIO are recognised by scripts/licenses/openfront-resources.txt (the
 * paths that existed at OpenFrontIO commit 6630a84, outside flags/, maps/ and
 * lang/, which have rules of their own). A new file that no rule covers fails
 * the check: add a rule for it with its real licence and source, or remove
 * it. Never add a file whose licence you can't establish. See CONTRIBUTING.md.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "..");
const RESOURCES = path.join(ROOT, "resources");

export type Origin =
  | "OpenWars"
  | "OpenFront"
  | "OpenFront, modified by OpenWars"
  | "Third party"
  | "Needs review";

export interface AssetRule {
  /** What the rule covers, for people. */
  label: string;
  matches: (rel: string) => boolean;
  license: string;
  origin: Origin;
  holder: string;
  source?: string;
}

const inherited = new Set(
  fs
    .readFileSync(path.join(HERE, "openfront-resources.txt"), "utf8")
    .split("\n")
    .filter(Boolean),
);

const re = (r: RegExp) => (rel: string) => r.test(rel);
const CC_BY_SA = "CC BY-SA 4.0";
const OFL = "SIL OFL 1.1";

export const ASSET_RULES: readonly AssetRule[] = [
  {
    label: "Copies of OpenWars' licence documents (LICENSE, NOTICE, ...)",
    matches: re(/^legal\//),
    license:
      "The documents' own terms (AGPL-3.0 text: verbatim copying allowed)",
    origin: "OpenWars",
    holder: "See each document",
  },
  {
    label: "OpenWars branding: logo, wordmark, favicon, app icons, key art",
    matches: re(
      /^(images\/(OW\.png|OpenWars\.png|OpenWarsLogo\.svg|OpenWarsFavicon\.svg|OpenWarsKeyArt\.jpg)|icons\/OpenWarsIcon512_(maskable|rounded)\.png)$/,
    ),
    license: CC_BY_SA,
    origin: "OpenWars",
    holder: "OpenWars contributors",
    source: "Made for OpenWars (key art: scripts/assets/generate_key_art.py)",
  },
  {
    label: "OpenWars unit and structure icons (AIR update, tanks)",
    matches: re(
      /^images\/(AAGun|Airbase|AttackHelicopter|Bomber|Fighter|Radar|Tank|TransportHelicopter)IconWhite\.svg$/,
    ),
    license: CC_BY_SA,
    origin: "OpenWars",
    holder: "OpenWars contributors",
    source: "Drawn for OpenWars",
  },
  {
    label: "OpenWars music and game-start sound",
    matches: re(/^sounds\/(music|effects)\/openwars-[\w-]+\.mp3$/),
    license: CC_BY_SA,
    origin: "OpenWars",
    holder: "OpenWars contributors",
    source: "Synthesised by scripts/assets/generate_audio.py (no samples)",
  },
  {
    label: "OpenWars legal pages (terms, privacy notice)",
    matches: re(/^public\/(terms-of-service|privacy-policy)\.html$/),
    license: CC_BY_SA,
    origin: "OpenWars",
    holder: "OpenWars contributors",
  },
  {
    label:
      "Sprite and icon atlases, with OpenWars' aircraft, tank and AIR structure sprites added",
    matches: re(/^atlases\/(unit|icon)-atlas\.png$/),
    license: CC_BY_SA,
    origin: "OpenFront, modified by OpenWars",
    holder: "OpenFront Inc. and contributors; additions OpenWars contributors",
  },
  {
    label: "Inter font",
    matches: re(
      /^fonts\/Inter-(latin|latin-ext)\.woff2$|^fonts\/Inter-OFL\.txt$/,
    ),
    license: OFL,
    origin: "Third party",
    holder: "The Inter Project Authors",
    source: "https://github.com/rsms/inter",
  },
  {
    label: "Orbitron font",
    matches: re(/^fonts\/Orbitron-latin\.woff2$|^fonts\/Orbitron-OFL\.txt$/),
    license: OFL,
    origin: "Third party",
    holder: "The Orbitron Project Authors",
    source: "https://github.com/theleagueof/orbitron",
  },
  {
    label: "Overpass font (map labels)",
    matches: re(/^fonts\/overpass(-bold)?\.woff$|^fonts\/Overpass-OFL\.txt$/),
    license: OFL,
    origin: "Third party",
    holder: "The Overpass Project Authors",
    source: "https://github.com/RedHatOfficial/Overpass",
  },
  {
    label: "round_6x6_modified bitmap digits (structure levels)",
    matches: re(/^fonts\/round_6x6_modified\.(png|xml)$/),
    license: "Unknown",
    origin: "Needs review",
    holder: "Unknown (inherited from OpenFrontIO, no source recorded)",
  },
  {
    label: "Guild and Medal icons",
    matches: re(/^images\/(Guild|Medal)IconWhite\.svg$/),
    license:
      "Noun Project licence (not recorded; Noun Project's free licence is CC BY 3.0)",
    origin: "Needs review",
    holder: "Trimanggolo Mulyo (Guild), Snow (Medal), per CREDITS.md",
    source: "https://thenounproject.com/",
  },
  {
    label: "FFA rank emblems",
    matches: re(/^images\/ffa-tiers\//),
    license: CC_BY_SA,
    origin: "Third party",
    holder: "OFstats",
    source: "https://ofstats.io",
  },
  {
    label: "Flags",
    matches: re(/^flags\//),
    license:
      "Per flag on Wikimedia Commons (most public domain; recorded upstream as CC BY-SA 3.0 DE)",
    origin: "Third party",
    holder: "Wikimedia Commons contributors",
    source: "https://commons.wikimedia.org/wiki/Flag",
  },
  {
    label: "Maps (terrain, nations, thumbnails)",
    matches: re(/^maps\//),
    license: `${CC_BY_SA}, built from the data sources in CREDITS.md (ODbL, public domain, CC BY, ...)`,
    origin: "OpenFront",
    holder: "OpenFront Inc. and contributors; data: see CREDITS.md",
  },
  {
    label: "Translations",
    matches: re(/^lang\//),
    license: CC_BY_SA,
    origin: "OpenFront, modified by OpenWars",
    holder:
      "OpenFront Inc., its translators, and OpenWars contributors (en.json)",
  },
  {
    label: "Inherited OpenFrontIO assets (resources/ at commit 6630a84)",
    matches: (rel) => inherited.has(rel),
    license: CC_BY_SA,
    origin: "OpenFront",
    holder: "OpenFront Inc. and contributors",
    source: "https://github.com/openfrontio/OpenFrontIO",
  },
];

/** Restricted OpenFront asset locations OpenWars may not ship. */
export const RESTRICTED_DIRS = ["proprietary"];

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.name.startsWith(".")) return [];
    return e.isDirectory() ? walk(p) : [p];
  });
}

export function resourceFiles(): string[] {
  return walk(RESOURCES)
    .map((f) => path.relative(RESOURCES, f).split(path.sep).join("/"))
    .sort();
}

export function ruleFor(rel: string): AssetRule | undefined {
  return ASSET_RULES.find((r) => r.matches(rel));
}

export function assetProblems(): string[] {
  const out: string[] = [];
  for (const rel of resourceFiles()) {
    if (rel === "LICENSE") continue;
    if (ruleFor(rel) === undefined) {
      out.push(
        `resources/${rel}: no licence recorded. Add a rule to scripts/licenses/assets.ts with its real licence and source, or remove it.`,
      );
    }
  }
  for (const dir of RESTRICTED_DIRS) {
    for (const f of walk(path.join(ROOT, dir))) {
      out.push(
        `${path.relative(ROOT, f)}: OpenFront's proprietary assets may not be shipped by OpenWars.`,
      );
    }
  }
  return out;
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  if (process.argv.includes("--list")) {
    const counts = new Map<AssetRule, number>();
    for (const rel of resourceFiles()) {
      const r = ruleFor(rel);
      if (r) counts.set(r, (counts.get(r) ?? 0) + 1);
    }
    console.log("| Files | Count | Licence | Origin | Holder |");
    console.log("| --- | --- | --- | --- | --- |");
    for (const r of ASSET_RULES) {
      console.log(
        `| ${r.label} | ${counts.get(r) ?? 0} | ${r.license} | ${r.origin} | ${r.holder} |`,
      );
    }
  }
  const errs = assetProblems();
  for (const e of errs) console.error(e);
  if (errs.length > 0) process.exit(1);
  console.log(
    `Asset licences OK: ${resourceFiles().length} files in resources/.`,
  );
}
