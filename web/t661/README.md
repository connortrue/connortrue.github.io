# Bingerforge studio hub (T-661)

One private hub page for Bingerforge. Plain HTML, CSS and JavaScript inside a
Cloudflare Worker. It follows the Bingerforge dev blog look (dark navy, mint,
mono labels) with PS1-era touches: hard shadows, pixel art and a memory-card
panel. It folds the studio front page, the Flikk lineup, the shop and the studio
links into one page with a sticky top nav: Home, Games, Shop, Links.

- Home: the studio front page (small-town grit, PS1-era style, serious about
  games) and the memory-card panel. The tab bar highlights the section in view.
- Games: the Flikk lineup. Flikk Minis (mini fig idle game) and Flikk Chess
  (PS1-style chess), each with one short card and a Play button that opens its
  private game preview in a new tab. Each preview asks for a Freebuff sign-in
  first.
- Shop: Series 1: Small Town Grit, six made-to-order PLA minis in lineup order
  with names, rarities, phases, sizes, print colours and prices: $11.99 each
  ($12 list). Any set of 2 or more figs gets the set price: 2 figs $19.99,
  3 figs $29.99, 4 figs $39.99, 5 figs $49.99, all 6 figs $59.99. The set price
  is $10 a fig minus one cent on the total (`SET_FIG_CENTS`). The order tray
  applies it as soon as the order holds 2 or more figs, and an "Add all 6 figs"
  button adds the full set. Two digital picks: the Flikk Series 1 Wallpaper Pack
  ($6, sent by email) and the Supporter Tip Jar ($3, $5, $10, $20). Neither
  needs stock, printing or shipping. `npm run pack` builds the wallpaper pack
  into `pack/` (six 1920x1080 PS1-style PNGs and a zip). `pack/` is ignored by
  git and sits outside `assets/`, so the site does not serve it: email
  `pack/flikk-series-1-wallpapers.zip` to the buyer's PayPal email after payment.
- Links: the 18 launcher links from the Bingerforge Studios launch site
  (T-557), in the same five groups and order: Games (10), Ports (4), Arcade (2),
  Tools (1) and Blogs (1). Every link opens in a new tab. Ticket numbers and
  other rough notes from the old launcher are stripped from the page copy; the
  names, groups and URLs stay. Pages that lived on the launch site (Portal
  Chamber 2, Crash Mania, Convoy Leap, Aetherfall, the one-shot arcade and the
  Studio Tools page) point at the launch site's live preview so they keep
  working while it is up.
- Order tray: add items, change quantities, see the total, copy a plain-text
  order note, then continue to PayPal.
- PayPal only. No card forms, no card fields and no payment scripts.
- Footer: All Rights Reserved line, private preview note, Freebuff referral link
  and sign out.

## What this hub can replace

The hub carries the content of these preview sites, so they can be unpublished
once Connor says yes:

- Bingerforge Studio Shop T-661 (private) — this site's own preview slot.
- Bingerforge Mini Fig Shop T-661 (private) — the earlier T-661 shop preview in
  the forge project.
- Bingerforge Studios Launch T-557 (private) — only after the Links section is
  checked signed in, or keep it up as the host of the six in-site prototype
  pages (Portal Chamber 2, Crash Mania, Convoy Leap, Aetherfall, the one-shot
  arcade and the Studio Tools page).

The Flikk Minis, Flikk Chess, Rust Rally, Rust Rally Rumble, Belfry, Forge
Playground, Portal Web, HTML5 Game Ports, Aetherfall & One-shot Arcade and the
Dev Blog previews are linked from the hub and must stay published.

## Private preview only

The Worker checks Sign in with Freebuff on every page, asset and API route, and
returns 401 when signed out. Pages send `noindex, nofollow, noarchive`, an
`X-Robots-Tag: noindex` header and `Cache-Control: private, no-store`, and
`assets/robots.txt` disallows everything. Deploy the preview environment only.
Production is never deployed or published until Connor says yes.

## Settings Connor must fill before a real sale

1. `PAYPAL_LINK` in `assets/config.js`. It is `''` now, which is placeholder mode.
   Placeholder mode cannot take money: no payment link is built and the checkout
   button stays off.
   - Paste your PayPal.me link, for example `https://paypal.me/YourName`. The shop
     appends the order total, for example `https://paypal.me/YourName/19.99USD`.
   - A full `https://www.paypal.com/...` payment link also works; it opens as-is and
     the buyer enters the order total shown on the page.
   - Only `https` links on `paypal.com` or `paypal.me` are accepted. Anything else
     stays in placeholder mode.
2. `SHIPPING_INCLUDED` in `assets/config.js`. It is `false` now because Connor has
   not confirmed the US shipping line. Set it to `true` to show `SHIPPING_LINE`
   ("Fig prices include standard shipping in the US; ask before ordering from
   outside the US.") in the order box. Edit `SHIPPING_LINE` to change the words.

Starter values to confirm before a real sale:
- Single fig price: `$11.99` with a `$12` list price. Edit `data-unit-cents` and
  `data-list-cents` on each fig Add button and the price text in `assets/index.html`.
- Set price: `$10` a fig minus one cent on the total, in `assets/shop.js`
  (`SET_FIG_CENTS`). It gives 2 figs $19.99, 3 figs $29.99, 4 figs $39.99, 5 figs
  $49.99 and all 6 figs $59.99. The set card and "Add all 6 figs" button are in
  `assets/index.html`.
- Digital picks: the wallpaper pack ($6, emailed after payment) and the tip jar
  ($3, $5, $10, $20). Neither needs stock or shipping.
- Links: the 18 launcher links live in the Links section of `assets/index.html`.
  `tests/site.test.mjs` pins every name, group and URL.

## Build, test, local preview

```sh
npm install
npm run build      # writes dist/worker.js
npm test           # node --test, builds the worker and the pack first
npm run serve      # local static preview on port 3000, not auth-gated, VM only
npm run pack       # rebuilds the wallpaper pack in pack/
```

The local `serve` script is for layout checks only. The real preview is the
auth-gated Worker deployed from `sites.manifest.json`.

## Files

- `assets/` the static site: index.html, styles.css, app.js, shop.js, config.js,
  favicon.svg, robots.txt.
- `site.js` signed-in handler: 401 sign-in page, private headers, `/api/me`.
- `worker.js` auth wrapper with Sign in with Freebuff, bundled to `dist/worker.js`.
- `sites.manifest.json` deploy manifest for the preview environment.
- `tests/` node:test checks for the shop logic, the Worker gate, the page, the
  hub nav, the Links section and the pack.
- `scripts/make-wallpapers.mjs` builds the Flikk Series 1 Wallpaper Pack into
  `pack/` with no dependencies: six 1920x1080 PNGs and a zip. `pack/` is ignored
  by git and is not uploaded with the site. `npm run pack` (also run by `npm test`)
  rebuilds it.

## Licence

All Rights Reserved. This site is part of the `connortrue.github.io` repository, so
the root `LICENSE` covers it: code, words, layout and pixel art are the property of
Connor True, with no permission granted to reuse them. The page footer says the same.
No third-party art, fonts or images are used. `@freebuff/auth` (Apache-2.0) and
`esbuild` (MIT) are build dependencies only.
