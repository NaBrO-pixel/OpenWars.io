import { Howler } from "howler";
import { ClientEnv } from "./ClientEnv";
import { isDesktopShell } from "./DesktopShell";

/**
 * Google AdSense H5 Games Ads (the Ad Placement API), on the open web only.
 * docs/AdSense.md covers the account side.
 *
 * Off unless the page names a publisher (index.html's script tag, or the
 * deployment's ADSENSE_CLIENT), and never inside a game
 * portal (they run their own ads and allow no others) or a native app shell.
 * Ads only play at breaks between games, never during play: a multiplayer
 * game keeps running while an ad covers it, so an ad mid-game would cost the
 * player their nation.
 *
 * Google decides whether a break shows an ad at all (frequency capping, the
 * data-ad-frequency-hint below, the player's consent), and adBreakDone is
 * called either way. When the script is blocked or fails to load, breaks
 * resolve at once.
 */

/** The H5 placement types OpenWars uses: a break between games. */
export type AdBreakType = "start" | "next";

interface AdBreakDoneInfo {
  breakStatus: string;
}

interface AdBreakOptions {
  type: AdBreakType;
  name: string;
  beforeAd?: () => void;
  afterAd?: () => void;
  adBreakDone?: (info: AdBreakDoneInfo) => void;
}

interface AdConfigOptions {
  preloadAdBreaks?: "on" | "auto";
  sound?: "on" | "off";
  onReady?: () => void;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
    adBreak?: (o: AdBreakOptions) => void;
    adConfig?: (o: AdConfigOptions) => void;
  }
}

const SCRIPT_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

/**
 * At most one ad every two minutes. Google treats it as a hint and may show
 * fewer.
 */
const FREQUENCY_HINT = "120s";

/**
 * A break never holds the game longer than this. adBreakDone is documented to
 * always fire; this only catches a script that stopped answering.
 */
export const AD_BREAK_DEADLINE_MS = 60_000;

type State = "off" | "loading" | "ready" | "failed";

let state: State = "off";

/**
 * Tracks the script's load. Once loaded, adsbygoogle.js swaps the queue
 * array for its own object with `loaded: true`, which is how a script that
 * finished before this module ran is recognised.
 */
function watchExisting(script: HTMLScriptElement): void {
  const queue = window.adsbygoogle as { loaded?: boolean } | undefined;
  if (queue?.loaded === true) {
    state = "ready";
    return;
  }
  script.addEventListener("load", () => {
    state = "ready";
  });
  script.addEventListener("error", () => {
    // Blocked (an ad blocker) or offline: breaks resolve immediately.
    state = "failed";
  });
}

function configuredClient(): string | undefined {
  try {
    const fromEnv = ClientEnv.adsenseClient();
    if (fromEnv !== undefined) return fromEnv;
  } catch {
    // No BOOTSTRAP_CONFIG (tests, a broken page): fall through to the tag.
  }
  // The script tag index.html carries names the publisher in its URL.
  const tag = document.head.querySelector<HTMLScriptElement>(
    `script[src^="${SCRIPT_SRC}"]`,
  );
  if (tag === null) return undefined;
  return new URL(tag.src).searchParams.get("client") ?? undefined;
}

function testMode(): boolean {
  try {
    return ClientEnv.adsenseTest();
  } catch {
    return false;
  }
}

export const h5Ads = {
  /** Whether this page shows H5 ads at all. */
  enabled(onGamePortal: boolean): boolean {
    return (
      !onGamePortal && !isDesktopShell() && configuredClient() !== undefined
    );
  },

  /**
   * Loads the AdSense script once. Safe to call repeatedly; a no-op when ads
   * are off for this page.
   */
  init(onGamePortal: boolean): void {
    if (state !== "off" || !h5Ads.enabled(onGamePortal)) return;
    const client = configuredClient()!;
    state = "loading";

    // The documented bootstrap: calls queue on adsbygoogle until the script
    // drains it.
    window.adsbygoogle = window.adsbygoogle ?? [];
    window.adBreak = window.adConfig = (
      o: AdBreakOptions | AdConfigOptions,
    ) => {
      window.adsbygoogle!.push(o);
    };

    // index.html carries the script tag itself; inject one only for a page
    // without it.
    const existing = document.head.querySelector<HTMLScriptElement>(
      `script[src^="${SCRIPT_SRC}"]`,
    );
    if (existing !== null) {
      watchExisting(existing);
    } else {
      const script = document.createElement("script");
      script.async = true;
      script.src = `${SCRIPT_SRC}?client=${encodeURIComponent(client)}`;
      script.crossOrigin = "anonymous";
      script.setAttribute("data-ad-client", client);
      script.setAttribute("data-ad-frequency-hint", FREQUENCY_HINT);
      if (testMode()) script.setAttribute("data-adbreak-test", "on");
      watchExisting(script);
      document.head.appendChild(script);
    }

    window.adConfig({ preloadAdBreaks: "on", sound: "on" });
  },

  /**
   * Asks for an ad at a break between games and resolves when it is over (or
   * when there was none). Game audio is muted while an ad plays.
   */
  adBreak(type: AdBreakType, name: string): Promise<void> {
    if (state !== "ready" || window.adBreak === undefined) {
      return Promise.resolve();
    }
    const adBreak = window.adBreak;
    return new Promise<void>((resolve) => {
      let muted = false;
      let settled = false;
      const unmute = () => {
        if (!muted) return;
        muted = false;
        Howler.mute(false);
      };
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        unmute();
        resolve();
      };
      const timer = setTimeout(finish, AD_BREAK_DEADLINE_MS);
      try {
        adBreak({
          type,
          name,
          beforeAd: () => {
            muted = true;
            Howler.mute(true);
          },
          afterAd: unmute,
          adBreakDone: finish,
        });
      } catch (e) {
        console.warn("H5 ad break failed", e);
        finish();
      }
    });
  },
};

/** Test-only. */
export function resetH5AdsForTest(): void {
  state = "off";
}

/** Test-only: pretend the script loaded. */
export function markH5AdsReadyForTest(): void {
  state = "ready";
}
