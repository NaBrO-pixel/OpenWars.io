import { Howler } from "howler";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClientEnv } from "../../src/client/ClientEnv";
import {
  AD_BREAK_DEADLINE_MS,
  h5Ads,
  markH5AdsReadyForTest,
  resetH5AdsForTest,
} from "../../src/client/H5Ads";

function configure(extra: Record<string, unknown> = {}) {
  window.BOOTSTRAP_CONFIG = {
    gitCommit: "abc",
    gameEnv: "prod",
    turnstileSiteKey: "k",
    jwtAudience: "example.com",
    ...extra,
  };
  ClientEnv.reset();
}

const adScripts = () =>
  document.head.querySelectorAll<HTMLScriptElement>(
    'script[src^="https://pagead2.googlesyndication.com/"]',
  );

describe("h5Ads", () => {
  beforeEach(() => {
    resetH5AdsForTest();
    document.head.innerHTML = "";
    delete window.adsbygoogle;
    delete window.adBreak;
    delete window.adConfig;
    delete window.openfrontDesktop;
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.BOOTSTRAP_CONFIG;
    ClientEnv.reset();
  });

  it("stays off without a publisher id", async () => {
    configure();
    h5Ads.init(false);
    expect(adScripts()).toHaveLength(0);
    await expect(h5Ads.adBreak("next", "x")).resolves.toBeUndefined();
  });

  it("loads the script once with the publisher id and frequency hint", () => {
    configure({ adsenseClient: "ca-pub-1234567890123456" });
    h5Ads.init(false);
    h5Ads.init(false);
    const scripts = adScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toContain("client=ca-pub-1234567890123456");
    expect(scripts[0].getAttribute("data-ad-frequency-hint")).toBe("120s");
    expect(scripts[0].hasAttribute("data-adbreak-test")).toBe(false);
    // adConfig was queued for the script to pick up.
    expect(window.adsbygoogle).toEqual([
      { preloadAdBreaks: "on", sound: "on" },
    ]);
  });

  it("asks for test ads in test mode", () => {
    configure({ adsenseClient: "ca-pub-1234567890123456", adsenseTest: true });
    h5Ads.init(false);
    expect(adScripts()[0].getAttribute("data-adbreak-test")).toBe("on");
  });

  it("loads nothing on a game portal or in the app shell", () => {
    configure({ adsenseClient: "ca-pub-1234567890123456" });
    h5Ads.init(true);
    expect(adScripts()).toHaveLength(0);
    window.openfrontDesktop = {};
    h5Ads.init(false);
    expect(adScripts()).toHaveLength(0);
  });

  it("skips breaks while the script has not loaded (an ad blocker)", async () => {
    configure({ adsenseClient: "ca-pub-1234567890123456" });
    h5Ads.init(false);
    const pushed = window.adsbygoogle!.length;
    await h5Ads.adBreak("next", "between_games");
    expect(window.adsbygoogle!.length).toBe(pushed);
  });

  it("mutes the game during an ad and resolves when the break is done", async () => {
    const calls: Parameters<NonNullable<Window["adBreak"]>>[0][] = [];
    window.adBreak = (o) => calls.push(o);
    markH5AdsReadyForTest();
    const mute = vi.spyOn(Howler, "mute");

    let done = false;
    const pending = h5Ads.adBreak("next", "between_games").then(() => {
      done = true;
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ type: "next", name: "between_games" });

    calls[0].beforeAd!();
    expect(mute).toHaveBeenLastCalledWith(true);
    await Promise.resolve();
    expect(done).toBe(false);

    calls[0].afterAd!();
    expect(mute).toHaveBeenLastCalledWith(false);
    calls[0].adBreakDone!({ breakStatus: "viewed" });
    await pending;
    expect(done).toBe(true);
    mute.mockRestore();
  });

  it("gives up on a script that never finishes the break", async () => {
    vi.useFakeTimers();
    window.adBreak = () => {};
    markH5AdsReadyForTest();
    const pending = h5Ads.adBreak("next", "between_games");
    vi.advanceTimersByTime(AD_BREAK_DEADLINE_MS);
    await expect(pending).resolves.toBeUndefined();
  });

  describe("with the script tag already in index.html", () => {
    const addTag = () => {
      const tag = document.createElement("script");
      tag.async = true;
      tag.src =
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1605732369448469";
      document.head.appendChild(tag);
      return tag;
    };

    it("uses that tag instead of adding a second one, and its publisher", () => {
      configure();
      const tag = addTag();
      expect(h5Ads.enabled(false)).toBe(true);
      h5Ads.init(false);
      expect(adScripts()).toHaveLength(1);
      tag.dispatchEvent(new Event("load"));
      const calls: unknown[] = [];
      window.adBreak = (o) => calls.push(o);
      void h5Ads.adBreak("next", "between_games");
      expect(calls).toHaveLength(1);
    });

    it("is ready at once when the script loaded before the game code", () => {
      configure();
      addTag();
      window.adsbygoogle = Object.assign([], { loaded: true });
      h5Ads.init(false);
      const calls: unknown[] = [];
      window.adBreak = (o) => calls.push(o);
      void h5Ads.adBreak("next", "between_games");
      expect(calls).toHaveLength(1);
    });

    it("asks for no breaks on a game portal", () => {
      configure();
      addTag();
      expect(h5Ads.enabled(true)).toBe(false);
    });
  });
});
