import { assetUrl } from "@openfront/shared/AssetUrls";
import { html, nothing, type TemplateResult } from "lit";
import { customElement, state } from "lit/decorators.js";
import { BaseModal } from "./components/BaseModal";
import { modalHeader } from "./components/ui/ModalHeader";
import { gamePortal } from "./GamePortal";
import {
  AGPL_URL,
  deployedCommit,
  isCommitHash,
  ORIGINAL_REPOSITORY_URL,
  sourceUrlFor,
} from "./SourceCode";
import { translateText } from "./Utils";

/** The licence documents shipped in resources/legal/, in reading order. */
export const LEGAL_DOCUMENTS = [
  { file: "legal/NOTICE.txt", key: "licenses.doc_notice" },
  { file: "legal/LICENSE.txt", key: "licenses.doc_license" },
  { file: "legal/LICENSE-ASSETS.txt", key: "licenses.doc_assets" },
  { file: "legal/THIRD_PARTY_NOTICES.md", key: "licenses.doc_third_party" },
  { file: "legal/CREDITS.md", key: "licenses.doc_credits" },
] as const;

/**
 * Open Source Licences (AGPL-3.0 section 5(d)'s "Appropriate Legal
 * Notices"): copyright, no warranty, the licence, how to get the source of
 * the exact version running, and third-party attributions. Opened from the
 * footer and from Help.
 *
 * On game portals (Poki), which ask games not to contain outgoing links,
 * addresses are shown as text to copy rather than as links. The licence
 * texts themselves are shipped with the game and shown here.
 */
@customElement("licenses-modal")
export class LicensesModal extends BaseModal {
  protected routerName: string | undefined = "licenses";

  @state() private openDoc: string | null = null;

  connectedCallback() {
    super.connectedCallback();
    // Only the page instance (#page-licenses) owns #modal=licenses. The
    // in-game overlay (#game-licenses, opened from the in-game settings)
    // must not touch the URL: a hash change during a match leaves the game.
    if (!this.inline) this.routerName = undefined;
  }
  @state() private docText: string | null = null;
  @state() private docError = false;

  protected renderHeaderSlot() {
    return modalHeader({
      title: translateText("licenses.title"),
      onBack: () => this.close(),
      ariaLabel: translateText("common.back"),
    });
  }

  /** A link, or on game portals the address as text to copy. */
  private address(url: string, label: string): TemplateResult {
    if (gamePortal.isOnGamePortal()) {
      return html`<span class="block">
        <span class="text-white/70">${label}:</span>
        <span class="select-all break-all font-mono text-xs text-aquarius"
          >${url}</span
        >
      </span>`;
    }
    return html`<a
      class="block underline text-aquarius hover:text-white break-all"
      href=${url}
      target="_blank"
      rel="noopener noreferrer"
      >${label}</a
    >`;
  }

  private async showDocument(file: string) {
    if (this.openDoc === file) {
      this.openDoc = null;
      return;
    }
    this.openDoc = file;
    this.docText = null;
    this.docError = false;
    try {
      const res = await fetch(assetUrl(file));
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      if (this.openDoc === file) this.docText = text;
    } catch {
      if (this.openDoc === file) this.docError = true;
    }
  }

  private section(title: string, body: TemplateResult): TemplateResult {
    return html`<section class="mb-5">
      <h3 class="ow-title mb-2 text-sm">${title}</h3>
      <div class="space-y-2 text-sm text-white/80 leading-relaxed">${body}</div>
    </section>`;
  }

  protected renderBody() {
    const commit = deployedCommit();
    const source = sourceUrlFor(commit);
    return html`<div class="px-4 py-3 max-w-3xl mx-auto" data-licenses>
      ${this.section(
        translateText("licenses.about_title"),
        html`<p>${translateText("licenses.about")}</p>
          <p class="font-semibold text-white" data-copyright>
            ${translateText("main.copyright")}
          </p>
          <p>${translateText("licenses.copyright_lines")}</p>`,
      )}
      ${this.section(
        translateText("licenses.license_title"),
        html`<p>${translateText("licenses.license")}</p>
          <p>${translateText("licenses.no_warranty")}</p>
          ${this.address(AGPL_URL, translateText("licenses.agpl_link"))}`,
      )}
      ${this.section(
        translateText("licenses.source_title"),
        html`<p>${translateText("licenses.source")}</p>
          <p class="text-xs text-white/60" data-source-version>
            ${
              isCommitHash(commit)
                ? translateText("licenses.version", { commit: commit ?? "" })
                : translateText("licenses.version_unknown")
            }
          </p>
          <div data-source-url=${source}>
            ${this.address(source, translateText("main.source_code"))}
          </div>
          ${this.address(
            ORIGINAL_REPOSITORY_URL,
            translateText("main.original_project"),
          )}`,
      )}
      ${this.section(
        translateText("licenses.documents_title"),
        html`<p>${translateText("licenses.documents")}</p>
          <ul class="space-y-1">
            ${LEGAL_DOCUMENTS.map(
              (d) =>
                html`<li>
                  <button
                    class="w-full rounded border border-white/15 px-3 py-2 text-left text-sm text-white hover:border-aquarius"
                    aria-expanded=${this.openDoc === d.file}
                    data-legal-doc=${d.file}
                    @click=${() => this.showDocument(d.file)}
                  >
                    ${translateText(d.key)}
                  </button>
                  ${
                    this.openDoc !== d.file
                      ? nothing
                      : html`<pre
                          class="mt-1 max-h-[50vh] overflow-auto whitespace-pre-wrap break-words rounded bg-black/40 p-3 text-xs text-white/80"
                          data-legal-text
                        >
${
                            this.docError
                              ? translateText("licenses.doc_error")
                              : (this.docText ??
                                translateText("licenses.loading"))
                          }</pre>`
                  }
                </li>`,
            )}
          </ul>`,
      )}
    </div>`;
  }
}
