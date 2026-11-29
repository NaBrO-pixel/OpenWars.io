import fs from "fs";
import path from "path";
import {
  buildPublicAssetManifest,
  PROPRIETARY_ASSETS_IN_USE,
} from "../src/server/PublicAssetManifest";

// OpenFront's proprietary/ assets (logos, key art, favicon, font, music and
// game-start sound) are © OpenFront Inc., "All Rights Reserved", and may only
// be used as part of OpenFront. OpenWars is not OpenFront, so it may not
// redistribute them: the directory was removed and OpenWars ships its own
// replacements from resources/ (see LICENSE-ASSETS). These checks keep any
// of them from coming back.
const ROOT = path.join(__dirname, "..");

/** The OpenFront proprietary files that were removed, by name. */
const OPENFRONT_PROPRIETARY = [
  "fonts/OpenFront.ttf",
  "icons/icon512_maskable.png",
  "icons/icon512_rounded.png",
  "images/Favicon.svg",
  "images/KeyArt.jpg",
  "images/OF.png",
  "images/OF.webp",
  "images/OpenFront.png",
  "images/OpenFront.webp",
  "images/OpenFrontLogo.png",
  "images/OpenFrontLogo.svg",
  "images/OpenFrontLogoDark.svg",
  "sounds/effects/game-start-alert.mp3",
  "sounds/music/gameplay-2.mp3",
  "sounds/music/gameplay-3.mp3",
  "sounds/music/gameplay.mp3",
  "sounds/music/menu-theme.mp3",
];

function files(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : [p];
  });
}

describe("OpenFront proprietary assets", () => {
  test("the proprietary/ directory holds no assets", () => {
    expect(files(path.join(ROOT, "proprietary"))).toEqual([]);
  });

  test("none of them is in resources/ under its OpenFront path", () => {
    const present = OPENFRONT_PROPRIETARY.filter((rel) =>
      fs.existsSync(path.join(ROOT, "resources", rel)),
    );
    expect(present).toEqual([]);
  });

  test("nothing refers to one by its OpenFront path", () => {
    const sources = [
      ...files(path.join(ROOT, "src")),
      ...files(path.join(ROOT, "packages")).filter(
        (f) => !f.includes("node_modules"),
      ),
      path.join(ROOT, "index.html"),
      path.join(ROOT, "vite.config.ts"),
      path.join(ROOT, "Dockerfile"),
    ].filter((f) => /\.(ts|html|css|json)$|Dockerfile$/.test(f));
    const users = sources.flatMap((f) => {
      const text = fs.readFileSync(f, "utf8");
      return OPENFRONT_PROPRIETARY.filter((rel) =>
        new RegExp(
          `(^|[^A-Za-z-])${rel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
        ).test(text),
      ).map((rel) => `${path.relative(ROOT, f)}: ${rel}`);
    });
    expect(users).toEqual([]);
  });

  test("a build publishes no proprietary file", () => {
    expect([...PROPRIETARY_ASSETS_IN_USE]).toEqual([]);
    expect(
      Object.keys(buildPublicAssetManifest([path.join(ROOT, "proprietary")])),
    ).toEqual([]);
  });
});
