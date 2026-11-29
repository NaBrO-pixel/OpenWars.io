# Licensing

OpenWars is an independently developed modified version of
[OpenFrontIO](https://github.com/openfrontio/OpenFrontIO). It is not an
official OpenFront product. See [NOTICE](NOTICE) for the copyright and
modification notice.

## At a glance

| What | Licence | Where it is described |
| --- | --- | --- |
| Source code (OpenFrontIO's and OpenWars' changes) | GNU AGPL v3.0, with the additional terms at the end of LICENSE | [LICENSE](LICENSE) |
| OpenFront assets in `resources/` | CC BY-SA 4.0 | [LICENSE-ASSETS](LICENSE-ASSETS) |
| OpenWars assets in `resources/` | CC BY-SA 4.0 | [LICENSE-ASSETS](LICENSE-ASSETS) |
| Fonts, flags, rank emblems, map data | Their own licences (SIL OFL 1.1, Wikimedia Commons, CC BY-SA, ODbL, public domain, ...) | [LICENSE-ASSETS](LICENSE-ASSETS), [CREDITS.md](CREDITS.md) |
| npm packages OpenWars uses | MIT, ISC, Apache-2.0, BSD, ... | [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |
| OpenFront's proprietary assets | All Rights Reserved: **not included in OpenWars** | [LICENSE-ASSETS](LICENSE-ASSETS) |

## Source code

All of OpenWars' code, including OpenWars' modifications and additions, is
licensed under the GNU Affero General Public License, version 3 (AGPL-3.0).
Portions are Copyright WarFront.io Team and OpenFront Inc. and contributors;
OpenWars' modifications are Copyright (c) 2026 OpenWars contributors.

LICENSE ends with additional terms under AGPL section 7, which OpenWars keeps:

- the notice "© OpenFront and Contributors" stays visible in the game (it is
  in the footer and on the loading screen);
- OpenWars must not misrepresent its relationship to OpenFront, use
  "OpenFront" as its title, or imply OpenFront's endorsement. The game, the
  README and NOTICE say it is an independently developed modified version,
  not an official OpenFront product.

## Getting the source code

AGPL-3.0 section 13 requires anyone who runs a modified version for users
over a network to offer those users its complete corresponding source code.
OpenWars does this as follows:

- The game's footer has a **Source code (AGPL-3.0)** link, and the **Open
  source licences** page (footer and Help) shows it too. It links to
  `https://github.com/NaBrO-pixel/OpenWars.io/tree/<commit>`: the exact
  revision the server runs, taken from its `GIT_COMMIT`. When the commit
  isn't known, the link goes to the repository itself.
- The licence texts (LICENSE, NOTICE, LICENSE-ASSETS, THIRD_PARTY_NOTICES.md,
  CREDITS.md) are shipped inside the game, in `resources/legal/`, so the
  Licences page works offline and in the Poki build.

**If you run an OpenWars server:**

1. Deploy only code that is pushed to a public repository. If you change the
   code, push your version first and set the source link to your repository
   (`SOURCE_REPOSITORY_URL` in `src/client/SourceCode.ts`).
2. Build with the commit you deploy, so the link points at it:
   `GIT_COMMIT=$(git rev-parse HEAD) docker compose up -d --build` (see
   [docs/SelfHosting.md](docs/SelfHosting.md)).
3. Keep the footer and the Licences page.

**On Poki** (`npm run build:poki`): Poki asks games not to contain outgoing
links, and any link that remains must open through its SDK. In the Poki build
the source address and licence links are shown as text that players can
copy, instead of links; the licence texts themselves are inside the game. The
build records its commit (`poki-build.json`), so the address shown is that
exact revision.

## Contributing

Code contributions are licensed under AGPL-3.0, asset contributions under
CC BY-SA 4.0 unless their licence says otherwise. See
[CONTRIBUTING.md](CONTRIBUTING.md) for what may be added and how it is
checked.

## Checks

- `npx tsx scripts/licenses/assets.ts`: every file in `resources/` has a
  recorded licence, and no OpenFront proprietary asset is present.
- `npx tsx scripts/licenses/thirdParty.ts`: every npm package OpenWars uses
  has an allowed licence, and THIRD_PARTY_NOTICES.md is up to date.
- `tests/Licensing.test.ts` runs both, and checks that the copies in
  `resources/legal/` match the root documents. It runs in CI with the rest of
  the tests.

This document describes how the licences apply; it is not legal advice.

# OpenFront licensing history (upstream)

The section below is OpenFrontIO's own licensing history, kept as OpenFront
wrote it. It describes OpenFrontIO; OpenWars branched from it at commit
6630a84 (22 November 2026), in Phase 5.

## Timeline

### Phase 1: MIT Only

- **Commits:** Initial commit through commit before 25d5cc370207fd39e0c3bcaa69873b8fc6c60e68
- **Date Range:** 2024 - March 25, 2025
- **License:** MIT License only
- **Applies to:** Entire project
- **Copyright Holders:** WarFront.io Team, OpenFront Inc. (and contributors)
- **Note:** OpenFront.io extensively modified/replaced almost all original code

### Phase 2: Mixed MIT/GPL

- **Starting Commit:** 25d5cc370207fd39e0c3bcaa69873b8fc6c60e68
- **Date:** March 25, 2025
- **Licenses:**
  - GPL v3.0 for `src/client` directory
  - MIT for all other directories
- **Copyright Holders:** OpenFront Inc. (and contributors)
- **Note:** Created split licensing structure with copyleft for client code

### Phase 3: AGPL + Creative Commons

- **Starting After:** 9d5c108b83937a30ab42de6b1dca5a64e577aaac
- **Date:** September 4, 2025
- **Licenses:**
  - **Code:** Licensed under AGPL v3.0 (entire codebase)
  - **Assets:** Creative Commons BY-SA 4.0 (all non-code assets)
- **Copyright Holders:** OpenFront Inc. (and contributors)
- **Changes:**
  - Unified licensing approach (no more directory-specific licenses)
  - Upgraded from GPL v3 to AGPL v3 for stronger network copyleft
  - Added Creative Commons BY-SA 4.0 for all assets
  - All new code is AGPL v3.0 only

### Phase 4: Mixed Asset Licensing

- **Starting After:** c2cf2ce65f74ac91859f68a84aec89aeda5722ee
- **Date:** September 28, 2025
- **Licenses:**
  - **Code:** AGPL v3.0 (unchanged from Phase 3)
  - **Open Assets (/resources):** Creative Commons BY-SA 4.0 (unchanged from Phase 3)
  - **Proprietary Assets (/proprietary):** All Rights Reserved
- **Copyright Holders:** OpenFront Inc. and Contributors
- **Changes:**
  - Added `/proprietary` directory for copyrighted assets
  - Established dual-track asset licensing structure
  - Open assets in `/resources` remain CC BY-SA 4.0
  - Proprietary assets override open assets during build process
  - Contributors retain copyright while granting usage rights to OpenFront Inc.

### Phase 5: Update AGPL Additional Attribution Terms

- **Starting After:** 9edf0349cb54db84d81f229091870242fabadce3
- **Date:** December 16, 2025
- **Changes:**
  - Added Section 7 additional terms to AGPL v3.0
  - Copyright notice preservation requirement in visible locations
  - Prohibition of misrepresentation for modified versions

## Important Notes

### For Code:

- All code prior to September 4, 2025 remains available under its original license (MIT or GPL as applicable from historical commits)
- New code contributions from September 4, 2025 forward are licensed under AGPL v3 only
- Forks and derivative works MUST comply with AGPL v3 terms
- Historical MIT-licensed code remains available under MIT from previous commits

### Legal Considerations:

- The AGPL's network copyleft provisions are stronger than GPL v3
- When combining code, the most restrictive compatible license applies to the combined work
- Consult legal counsel for specific compliance questions

## Asset licensing (upstream, superseded for OpenWars by LICENSE-ASSETS)

> For OpenWars, [LICENSE-ASSETS](LICENSE-ASSETS) is accurate: not every asset is CC BY-SA, and OpenFront's proprietary assets are not included.

### Repository Assets

All assets included in this repository (graphics, sounds, music, models) are licensed under Creative Commons BY-SA 4.0.

### External/Proprietary Assets

**The following assets are NOT included in the open source license:**

- Assets hosted on our CDN/servers
- Assets stored in our database
- Premium skins, models, and textures
- Sound effects and music accessed via API
- Any assets not explicitly included in this repository
- Any asset in the proprietary/ folder

These external assets are:

- Copyright © 2024-2026 OpenFront Inc.
- All Rights Reserved
- NOT licensed for use, modification, or redistribution
- Proprietary and may not be extracted, copied, or used outside of the official OpenFront.io service

### Important Legal Notice

Accessing, downloading, extracting, or using proprietary assets from our servers/database without explicit written permission is prohibited and may violate copyright law.

The open source license (AGPL) applies ONLY to code. The CC BY-SA license applies ONLY to assets included in this repository. All other assets remain proprietary.

### Contributing (upstream)

See CONTRIBUTING.md for current licensing requirements. All code contributions are licensed under AGPL v3 and assets under CC BY-SA 4.0.

For questions, contact OpenFront Inc.

## Historical MIT License

Portions Copyright (c) 2024 WarFront.io Team
Portions Copyright (c) 2024-2025 OpenFront Inc. (and contributors)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
