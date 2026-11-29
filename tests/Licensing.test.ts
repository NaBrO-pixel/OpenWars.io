// Licensing checks (LICENSING.md, "Checks"). Each wraps a script in
// scripts/licenses/ that can also run on its own; see CONTRIBUTING.md.
import fs from "fs";
import path from "path";
import {
  assetProblems,
  resourceFiles,
  ruleFor,
} from "../scripts/licenses/assets";
import { staleLegalCopies } from "../scripts/licenses/syncLegal";
import {
  collect,
  problems as dependencyProblems,
  render,
} from "../scripts/licenses/thirdParty";

const ROOT = path.join(__dirname, "..");

describe("licensing", () => {
  test("every file in resources/ has a recorded licence, and no OpenFront proprietary asset is present", () => {
    expect(assetProblems()).toEqual([]);
  });

  test("OpenWars' own assets are recorded as OpenWars' and CC BY-SA 4.0", () => {
    for (const rel of [
      "images/OpenWarsLogo.svg",
      "images/OpenWarsFavicon.svg",
      "images/TankIconWhite.svg",
      "sounds/music/openwars-menu.mp3",
    ]) {
      expect(resourceFiles()).toContain(rel);
      expect(ruleFor(rel)?.origin).toBe("OpenWars");
      expect(ruleFor(rel)?.license).toBe("CC BY-SA 4.0");
    }
    // Fonts keep their own licence, with its text next to them.
    expect(ruleFor("fonts/Orbitron-latin.woff2")?.license).toBe("SIL OFL 1.1");
    expect(
      fs.existsSync(path.join(ROOT, "resources/fonts/Overpass-OFL.txt")),
    ).toBe(true);
  });

  test("a new file with no recorded licence is caught", () => {
    expect(ruleFor("images/SomethingNew.png")).toBeUndefined();
  });

  test("every npm package OpenWars uses has an allowed licence", () => {
    expect(dependencyProblems(collect())).toEqual([]);
  });

  test("THIRD_PARTY_NOTICES.md is up to date", () => {
    const current = fs.readFileSync(
      path.join(ROOT, "THIRD_PARTY_NOTICES.md"),
      "utf8",
    );
    expect(current === render(collect())).toBe(true);
  });

  test("the licence documents shipped with the game match the repository's", () => {
    expect(staleLegalCopies()).toEqual([]);
  });

  test("the AGPL text and its additional terms are intact", () => {
    const license = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8");
    expect(license).toContain("GNU AFFERO GENERAL PUBLIC LICENSE");
    expect(license).toContain("Version 3, 19 November 2007");
    expect(license).toContain("=== ADDITIONAL TERMS (AGPL v3 Section 7) ===");
    expect(license).toContain('"© OpenFront and Contributors"');
  });

  test("the OpenFront copyright stays in the footer and on the loading screen", () => {
    const en = JSON.parse(
      fs.readFileSync(path.join(ROOT, "resources/lang/en.json"), "utf8"),
    );
    expect(en.main.copyright).toBe("© OpenFront and Contributors");
    const footer = fs.readFileSync(
      path.join(ROOT, "src/client/components/Footer.ts"),
      "utf8",
    );
    const loading = fs.readFileSync(
      path.join(ROOT, "src/client/GameStartingModal.ts"),
      "utf8",
    );
    expect(footer).toContain('data-i18n="main.copyright"');
    expect(loading).toContain('translateText("main.copyright")');
  });

  test("the licences page is reachable from the footer, Help and, during a game, the settings", () => {
    const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
    expect(read("index.html")).toContain('id="page-licenses"');
    expect(read("index.html")).toContain('id="game-licenses"');
    expect(read("src/client/components/Footer.ts")).toContain(
      "data-licenses-link",
    );
    expect(read("src/client/HelpModal.ts")).toContain(
      'showPage?.("page-licenses")',
    );
    expect(read("src/client/UserSettingModal.ts")).toContain(
      "data-settings-licenses",
    );
  });

  test("NOTICE says what OpenWars is and where its source is", () => {
    const notice = fs.readFileSync(path.join(ROOT, "NOTICE"), "utf8");
    expect(notice).toContain("modified version of OpenFrontIO");
    expect(notice).toContain("https://github.com/openfrontio/OpenFrontIO");
    expect(notice).toContain("https://github.com/NaBrO-pixel/OpenWars.io");
    expect(notice).toContain("not an official OpenFront product");
  });
});
