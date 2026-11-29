import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClientEnv } from "../../src/client/ClientEnv";
import { Footer } from "../../src/client/components/Footer";
import {
  deployedCommit,
  isCommitHash,
  ORIGINAL_REPOSITORY_URL,
  SOURCE_REPOSITORY_URL,
  sourceUrlFor,
} from "../../src/client/SourceCode";

const SHA = "4dc8859cb2a6656c454352759aef6fc3ab37bda3";

function bootstrap(gitCommit: string) {
  (window as { BOOTSTRAP_CONFIG?: unknown }).BOOTSTRAP_CONFIG = {
    gameEnv: "prod",
    turnstileSiteKey: "k",
    jwtAudience: "localhost",
    gitCommit,
  };
  ClientEnv.reset();
}

afterEach(() => {
  delete (window as { BOOTSTRAP_CONFIG?: unknown }).BOOTSTRAP_CONFIG;
  ClientEnv.reset();
  vi.restoreAllMocks();
});

describe("source code link (AGPL section 13)", () => {
  it("points at the exact deployed commit", () => {
    expect(sourceUrlFor(SHA)).toBe(`${SOURCE_REPOSITORY_URL}/tree/${SHA}`);
    expect(sourceUrlFor("4dc8859")).toBe(
      `${SOURCE_REPOSITORY_URL}/tree/4dc8859`,
    );
  });

  it("falls back to the repository when the commit isn't known", () => {
    for (const c of ["DEV", "selfhosted", "unknown", "", undefined, null]) {
      expect(isCommitHash(c)).toBe(false);
      expect(sourceUrlFor(c)).toBe(SOURCE_REPOSITORY_URL);
    }
  });

  it("reads the server's GIT_COMMIT, and survives a page without one", () => {
    expect(deployedCommit()).toBeUndefined();
    bootstrap(SHA);
    expect(deployedCommit()).toBe(SHA);
  });

  it("names OpenWars' repository and the original project", () => {
    expect(SOURCE_REPOSITORY_URL).toBe(
      "https://github.com/NaBrO-pixel/OpenWars.io",
    );
    expect(ORIGINAL_REPOSITORY_URL).toBe(
      "https://github.com/openfrontio/OpenFrontIO",
    );
  });
});

describe("footer legal notices", () => {
  let footer: Footer;

  beforeEach(() => {
    if (!customElements.get("page-footer")) {
      customElements.define("page-footer", Footer);
    }
  });
  afterEach(() => footer?.remove());

  async function mount(): Promise<Footer> {
    footer = document.createElement("page-footer") as Footer;
    document.body.appendChild(footer);
    await footer.updateComplete;
    return footer;
  }

  it("keeps the OpenFront copyright and adds the modification notice", async () => {
    await mount();
    expect(footer.querySelector('[data-i18n="main.copyright"]')).not.toBeNull();
    const attribution = footer.querySelector("[data-attribution]");
    expect(attribution).not.toBeNull();
    expect(
      attribution!.querySelector('[data-i18n="main.modified_notice"]'),
    ).not.toBeNull();
  });

  it("links the source of the deployed commit and the licences page", async () => {
    bootstrap(SHA);
    await mount();
    const link = footer.querySelector(
      "[data-source-link]",
    ) as HTMLAnchorElement;
    expect(link.href).toBe(`${SOURCE_REPOSITORY_URL}/tree/${SHA}`);
    const show = vi.fn();
    window.showPage = show;
    (footer.querySelector("[data-licenses-link]") as HTMLButtonElement).click();
    expect(show).toHaveBeenCalledWith("page-licenses");
  });
});
