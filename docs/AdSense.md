# Ads: Google AdSense H5 Games Ads

OpenWars can show ads from Google AdSense's
[H5 Games Ads](https://support.google.com/adsense/answer/9959170) (the Ad
Placement API) on your own website, configured by `ADSENSE_CLIENT`. The
Docker deployment (`deploy/`) sets it to OpenWars' publisher id by default;
`npm run dev` and any server started without it show no ads.

## Where ads show

Only at breaks between games, never during play (a multiplayer game keeps
running under an ad, so one mid-game would cost the player their nation):

- when a solo game is started, before it loads;
- when a player leaves a game with the in-game exit button.

Both use the `next` placement type. Google decides whether each break
actually shows an ad; the page asks for at most one every two minutes
(`data-ad-frequency-hint="120s"`). Game sound is muted while an ad plays.

The AdSense script tag (`ca-pub-1605732369448469`) is written directly in the
`<head>` of `index.html`, so every page of this build loads it. Ad breaks
are never requested on game portals (CrazyGames, VIVERSE, which run their
own ads) or in the desktop/Android app, but the script itself still loads
there. Builds for Poki live on the `Poki` branch, without it. With an ad
blocker, breaks are skipped.

The code is in `src/client/H5Ads.ts`, called through `src/client/GamePortal.ts`
(`maybeInit` sets up the Ad Placement API on the script tag, adding the tag
only to a page without one; `requestMidgameAd` asks for a break).

## Setting it up

These steps happen in your Google account; nothing in this repository can do
them for you.

1. **Get an AdSense account** at <https://adsense.google.com> and add your
   site (your `DOMAIN`). Google reviews the site before it serves ads; the
   site has to be live and reachable.
2. **Apply for H5 Games Ads.** It is a separate programme inside AdSense:
   apply through the form linked from the
   [H5 Games Ads help page](https://support.google.com/adsense/answer/9959170)
   and wait for approval.
3. **Publisher id.** OpenWars' id, `ca-pub-1605732369448469`, is the default in
   `deploy/docker-compose.yml` and `deploy/env.example`. To use another
   account, set `ADSENSE_CLIENT` in `deploy/.env`; `ADSENSE_CLIENT=off` turns
   ads off. Restart: `docker compose up -d`. The server refuses to start with
   a malformed id. With an id set, every page carries
   `<meta name="google-adsense-account" content="ca-pub-…">` in its head,
   which AdSense accepts for site verification.

4. **ads.txt.** With `ADSENSE_CLIENT` set, the game serves
   `https://<DOMAIN>/ads.txt` containing your account line. AdSense checks it
   (Sites → your site); it can take a few days to show as found.
5. **Consent (EEA, UK, Switzerland).** Google requires a certified consent
   message for visitors there. In AdSense go to **Privacy & messaging** and
   publish the **European regulations** message for your site; AdSense shows
   it through the same script, so no code change is needed. Do the same for
   the US state regulations message if you want it.
6. **Privacy policy.** `resources/public/privacy-policy.html` has an
   advertising section describing Google's use of cookies. Read it and make
   sure it matches what you have enabled; it has not been reviewed by a
   lawyer.

## Testing

Set `ADSENSE_TEST=on` to ask Google for test ads only (the
`data-adbreak-test` attribute), then start a solo game or leave one. Remove it
before going live: test mode earns nothing.

With `npm run dev`, set `ADSENSE_CLIENT` in the environment; Google only fills
ads on the domain added in your AdSense account.
