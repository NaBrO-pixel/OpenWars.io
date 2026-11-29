/**
 * Third-party software that OpenWars runs or ships, with licences.
 *
 *   npx tsx scripts/licenses/thirdParty.ts           check (CI): every package
 *                                                    has an allowed licence and
 *                                                    THIRD_PARTY_NOTICES.md is
 *                                                    up to date
 *   npx tsx scripts/licenses/thirdParty.ts --write   regenerate the file
 *
 * "Ships" means: the packages the source code imports (src/, packages/*\/src,
 * whether they are dependencies or bundled devDependencies such as Lit), the
 * runtime dependencies in package.json, and everything those depend on.
 * Platform-specific binaries (packages with "os"/"cpu" fields, e.g.
 * @esbuild/linux-x64) are left out so the file is the same on every machine.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "..");
const OUT = path.join(ROOT, "THIRD_PARTY_NOTICES.md");

/**
 * Licences OpenWars may combine with AGPL-3.0 code and redistribute.
 * Anything else fails the check until it is reviewed and added here (or to
 * REVIEWED below, for a single package).
 */
export const ALLOWED_LICENSES = new Set([
  "MIT",
  "MIT-0",
  "ISC",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "0BSD",
  "Apache-2.0",
  "BlueOak-1.0.0",
  "CC0-1.0",
  "Unlicense",
  "Python-2.0",
  "(MPL-2.0 OR Apache-2.0)",
  "(MIT OR Apache-2.0)",
  "(MIT OR CC0-1.0)",
]);

/** Single packages reviewed by hand: name -> why it is acceptable. */
const REVIEWED: Record<string, string> = {};

interface Pkg {
  name: string;
  version: string;
  license: string;
  source: string;
  dir: string;
}

function readJson(file: string): Record<string, unknown> | null {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** The package directory `name` resolves to from `fromDir` (node resolution). */
function findPackageDir(name: string, fromDir: string): string | null {
  let dir = fromDir;
  for (;;) {
    const candidate = path.join(dir, "node_modules", name, "package.json");
    if (fs.existsSync(candidate)) return path.dirname(candidate);
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function licenseOf(json: Record<string, unknown>): string {
  const l = json.license ?? json.licenses;
  if (typeof l === "string") return l;
  if (Array.isArray(l)) {
    const names = l.map((x) => (typeof x === "string" ? x : x?.type));
    return names.length === 1 ? String(names[0]) : `(${names.join(" OR ")})`;
  }
  if (l && typeof l === "object" && "type" in l) return String(l.type);
  return "UNKNOWN";
}

function sourceOf(json: Record<string, unknown>, name: string): string {
  const repo = json.repository;
  let url =
    typeof repo === "string"
      ? repo
      : repo && typeof repo === "object" && "url" in repo
        ? String(repo.url)
        : typeof json.homepage === "string"
          ? json.homepage
          : `https://www.npmjs.com/package/${name}`;
  url = url
    .replace(/^git\+/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/^ssh:\/\/git@/, "https://")
    .replace(/^git@github\.com:/, "https://github.com/")
    .replace(/\.git$/, "");
  if (/^github:/.test(url))
    url = url.replace(/^github:/, "https://github.com/");
  if (/^[\w.-]+\/[\w.-]+$/.test(url)) url = `https://github.com/${url}`;
  return url;
}

/** Bare module specifiers imported by OpenWars' own source. */
function importedPackages(): Set<string> {
  const roots = [path.join(ROOT, "src")];
  const pkgs = path.join(ROOT, "packages");
  for (const p of fs.readdirSync(pkgs)) roots.push(path.join(pkgs, p, "src"));
  const names = new Set<string>();
  const spec = /(?:from|import)\s*\(?\s*["']([^"'./][^"']*)["']/g;
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== "node_modules") walk(p);
      } else if (/\.(ts|tsx|js|mjs)$/.test(e.name)) {
        for (const m of fs.readFileSync(p, "utf8").matchAll(spec)) {
          const s = m[1];
          if (s.startsWith("node:") || s.startsWith("resources/")) continue;
          const parts = s.split("/");
          names.add(s.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]);
        }
      }
    }
  };
  roots.forEach(walk);
  return names;
}

export function collect(): Pkg[] {
  const rootJson = readJson(path.join(ROOT, "package.json"))!;
  const start = new Set<string>([
    ...Object.keys((rootJson.dependencies as object) ?? {}),
    ...importedPackages(),
  ]);
  const found = new Map<string, Pkg>();
  const queue: [string, string][] = [...start].map((n) => [n, ROOT]);
  while (queue.length > 0) {
    const [name, from] = queue.shift()!;
    const dir = findPackageDir(name, from);
    if (dir === null) continue; // a Node built-in or an optional package not installed
    const json = readJson(path.join(dir, "package.json"));
    if (json === null) continue;
    if (json.os !== undefined || json.cpu !== undefined) continue;
    const version = String(json.version ?? "0.0.0");
    const key = `${name}@${version}`;
    if (found.has(key)) continue;
    // OpenWars' own workspace packages are this repository's AGPL code.
    if (fs.realpathSync(dir).startsWith(path.join(ROOT, "packages"))) {
      for (const d of Object.keys((json.dependencies as object) ?? {})) {
        queue.push([d, dir]);
      }
      continue;
    }
    found.set(key, {
      name,
      version,
      license: licenseOf(json),
      source: sourceOf(json, name),
      dir,
    });
    for (const d of Object.keys((json.dependencies as object) ?? {})) {
      queue.push([d, dir]);
    }
  }
  return [...found.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );
}

export function problems(pkgs: Pkg[]): string[] {
  return pkgs
    .filter((p) => !ALLOWED_LICENSES.has(p.license) && !(p.name in REVIEWED))
    .map(
      (p) =>
        `${p.name}@${p.version}: licence "${p.license}" is not on the allowed list`,
    );
}

/** Copyright lines from a package's own licence file, for attribution. */
function copyrightOf(dir: string): string {
  const file = fs
    .readdirSync(dir)
    .find((f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f));
  if (file === undefined) return "";
  const lines = fs
    .readFileSync(path.join(dir, file), "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) =>
        /^(\(c\)|copyright\b|©)/i.test(l) &&
        /\b(19|20)\d{2}\b/.test(l) &&
        !/copyright (notice|holder|owner|license)/i.test(l),
    )
    .slice(0, 3);
  return lines.join("; ");
}

const FONTS_AND_ASSETS = `## Fonts bundled in \`resources/fonts/\`

| Font | Licence | Source | Copyright |
| --- | --- | --- | --- |
| Inter | SIL Open Font License 1.1 ([text](resources/fonts/Inter-OFL.txt)) | https://github.com/rsms/inter | Copyright (c) 2016 The Inter Project Authors |
| Orbitron | SIL Open Font License 1.1 ([text](resources/fonts/Orbitron-OFL.txt)) | https://github.com/theleagueof/orbitron | Copyright 2018 The Orbitron Project Authors |
| Overpass (\`overpass.woff\`, \`overpass-bold.woff\`, MSDF atlases for map labels) | SIL Open Font License 1.1 ([text](resources/fonts/Overpass-OFL.txt)) | https://github.com/RedHatOfficial/Overpass | Copyright 2021 The Overpass Project Authors |
| \`round_6x6_modified\` bitmap digits | **Unknown: needs review** (inherited from OpenFrontIO, no source recorded) | — | — |

Map data, flags and icons from third parties are listed with their licences
and authors in [CREDITS.md](CREDITS.md). Asset licensing is described in
[LICENSE-ASSETS](LICENSE-ASSETS).
`;

export function render(pkgs: Pkg[]): string {
  const byLicense = new Map<string, number>();
  for (const p of pkgs)
    byLicense.set(p.license, (byLicense.get(p.license) ?? 0) + 1);
  const summary = [...byLicense.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([l, n]) => `${l} (${n})`)
    .join(", ");
  const rows = pkgs.map((p) => {
    const c = copyrightOf(p.dir).replace(/\|/g, "\\|");
    return `| ${p.name} | ${p.version} | ${p.license} | ${p.source} | ${c} |`;
  });
  return `# Third-party notices

OpenWars (a modified version of OpenFrontIO, AGPL-3.0; see [NOTICE](NOTICE))
includes or runs the third-party software below. Each component remains under
its own licence; their licence texts are in the packages themselves
(\`node_modules/<name>/\`) and at the source URLs. Combining them with
OpenWars' AGPL-3.0 code is permitted by each of these licences.

This file is generated by \`npx tsx scripts/licenses/thirdParty.ts --write\`
from the packages OpenWars' source imports and the runtime dependencies in
\`package.json\`, with everything they depend on. CI fails if it is out of
date or if a package has a licence not on the reviewed list
(\`scripts/licenses/thirdParty.ts\`).

Licences: ${summary}.

## npm packages

| Component | Version | Licence | Source | Copyright (from the package's licence file) |
| --- | --- | --- | --- | --- |
${rows.join("\n")}

${FONTS_AND_ASSETS}`;
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  const pkgs = collect();
  const errs = problems(pkgs);
  const text = render(pkgs);
  if (process.argv.includes("--write")) {
    fs.writeFileSync(OUT, text);
    console.log(`Wrote ${path.relative(ROOT, OUT)}: ${pkgs.length} packages.`);
  } else if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== text) {
    errs.push(
      "THIRD_PARTY_NOTICES.md is out of date: run npx tsx scripts/licenses/thirdParty.ts --write",
    );
  }
  for (const e of errs) console.error(e);
  if (errs.length > 0) process.exit(1);
  console.log(`Third-party licences OK: ${pkgs.length} packages.`);
}
