import { ClientEnv } from "./ClientEnv";

/**
 * Where users get OpenWars' source code (AGPL-3.0 section 13; LICENSING.md,
 * "Getting the source code").
 *
 * If you run a modified OpenWars, set SOURCE_REPOSITORY_URL to the public
 * repository holding your version, and deploy with GIT_COMMIT set to the
 * commit you run, so the link leads to exactly that code.
 */
export const SOURCE_REPOSITORY_URL =
  "https://github.com/NaBrO-pixel/OpenWars.io";

/** The project OpenWars is a modified version of. */
export const ORIGINAL_REPOSITORY_URL =
  "https://github.com/openfrontio/OpenFrontIO";

/** The full AGPL-3.0 text, on the FSF's site (the game also ships a copy). */
export const AGPL_URL = "https://www.gnu.org/licenses/agpl-3.0.html";

/** A Git commit id (short or full), as GIT_COMMIT reports it. */
export function isCommitHash(commit: string | undefined | null): boolean {
  return typeof commit === "string" && /^[0-9a-f]{7,40}$/i.test(commit);
}

/**
 * The source of the version this page runs: the repository at `commit`
 * when it is a real commit, otherwise the repository itself (a dev build,
 * or a server deployed without GIT_COMMIT).
 */
export function sourceUrlFor(commit: string | undefined | null): string {
  return isCommitHash(commit)
    ? `${SOURCE_REPOSITORY_URL}/tree/${commit!.toLowerCase()}`
    : SOURCE_REPOSITORY_URL;
}

/**
 * The commit this page was built from (the server's GIT_COMMIT), or
 * undefined when the page carries no bootstrap configuration.
 */
export function deployedCommit(): string | undefined {
  try {
    return ClientEnv.gitCommit();
  } catch {
    return undefined;
  }
}
