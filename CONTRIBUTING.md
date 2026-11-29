# Contributing to OpenWars

OpenWars is an independently developed modified version of
[OpenFrontIO](https://github.com/openfrontio/OpenFrontIO) (see
[NOTICE](NOTICE)). It is not an official OpenFront product: please report
OpenWars issues and send OpenWars changes to
[NaBrO-pixel/OpenWars.io](https://github.com/NaBrO-pixel/OpenWars.io), not to
OpenFront.

## Getting started

```bash
npm run inst   # install dependencies (npm ci --ignore-scripts; don't use npm install)
npm run dev    # client and server with hot reload, on http://localhost:9000
npm test       # all tests
```

Before opening a pull request, run:

```bash
npm run typecheck
npm run lint
npm test
```

[CLAUDE.md](CLAUDE.md) describes the architecture (the deterministic engine,
the client, the server) and the rules the engine code follows.

## Translations

Add every new player-visible text to `resources/lang/en.json` and show it
through `translateText()`. Don't edit the other language files.

## Licences of contributions

- **Code** you contribute is licensed under the GNU AGPL v3.0, like the rest
  of OpenWars ([LICENSE](LICENSE)). Keep existing copyright notices, including
  "© OpenFront and Contributors" in the footer and loading screen, which
  LICENSE's additional terms require.
- **Assets** you make for OpenWars are licensed under CC BY-SA 4.0
  ([LICENSE-ASSETS](LICENSE-ASSETS)), credited to "OpenWars contributors".

## Assets and licences

Every file in `resources/` must have a known licence that allows OpenWars to
redistribute it. You may add:

- your own work, made for OpenWars (licensed CC BY-SA 4.0);
- work under CC0, public domain, CC BY, CC BY-SA, the SIL Open Font License,
  MIT, Apache-2.0 or BSD, with its attribution and licence text.

You may **not** add:

- anything from OpenFront's `proprietary/` directory, or files OpenFront
  serves from its own servers, CDN or API (All Rights Reserved);
- "non-commercial" (NC) or "no derivatives" (ND) work, or work whose licence
  you can't establish;
- logos or branding of other games or companies.

When you add an asset:

1. Record it in `scripts/licenses/assets.ts`: a rule with its licence, its
   origin, its copyright holder and its source URL.
2. Credit third-party work in [CREDITS.md](CREDITS.md), and put its licence
   text next to it if the licence asks for that (fonts: `*-OFL.txt`).
3. Run `npx tsx scripts/licenses/assets.ts`. CI fails for any file in
   `resources/` that no rule covers.

## Dependencies

New npm packages must have a licence on the list in
`scripts/licenses/thirdParty.ts` (MIT, ISC, Apache-2.0, BSD, ...). After
adding, updating or removing one, regenerate the notices:

```bash
npx tsx scripts/licenses/thirdParty.ts --write
```

CI fails if THIRD_PARTY_NOTICES.md is out of date or a package has a licence
that hasn't been reviewed.

## Licence documents shipped with the game

`resources/legal/` holds copies of LICENSE, NOTICE, LICENSE-ASSETS,
THIRD_PARTY_NOTICES.md and CREDITS.md, which the game's Open Source Licences
page shows. After changing any of them, run:

```bash
npx tsx scripts/licenses/syncLegal.ts
```
