# Bingerforge studio hub (T-661)

One hub page for Bingerforge. Plain HTML, CSS and JavaScript inside a
Cloudflare Worker. It follows the Bingerforge dev blog look (dark navy, mint,
mono labels) with PS1-era touches: hard shadows, pixel art and a memory-card
panel. It folds the studio front page, the Flikk lineup, the shop and the studio
links into one page with a sticky top nav: Home, Games, Shop, Links.

- Home: the studio front page (small-town grit, PS1-era style, serious about
  games) and the memory-card panel. The tab bar highlights the section in view.
- Games: the Flikk lineup. Flikk Minis (mini fig idle game) has a Play button
  that opens its public production site in a new tab, with no sign-in. Flikk
  Chess (PS1-style chess) shows a short "Coming soon" label and has no link:
  the game's data pack is not in its repo yet, so it cannot stand alone on a
  public site.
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
- Links: only public sites, in the Games group: Flikk Minis, which opens in a
  new tab with no sign-in. The old 18 private preview links were removed so a
  visitor never lands on a sign-in page from the hub. More links go in as each
  site opens to everyone.
- Order tray: add items, change quantities, see the total, copy a plain-text
  order note, then continue to PayPal.
- PayPal only. No card forms, no card fields and no payment scripts.
- Footer: All Rights Reserved line and Freebuff referral link.

## Public hub and private preview

Production serves the public hub to every visitor: no sign-in, no private
notes, no ticket numbers and no sign-in or sign-out links. The public pages
keep `noindex, nofollow, noarchive` and `robots.txt` disallows everything until
Connor says to index the site.

The public page has no sign-in prompt, no login button and no sign-in link. The
Games tab shows Flikk Minis plus a "Coming soon" label for Flikk Chess, and the
Links tab lists only Flikk Minis, so a signed-out visitor never lands on a
sign-in page from the hub.

`PAYPAL_LINK` is a Sites secret on the Worker, never a file in this repo. The
Worker builds `/config.js` at request time from `env.PAYPAL_LINK` (only https
links on `paypal.com` or `paypal.me` are accepted). The repo copy in
`assets/config.js` stays `PAYPAL_LINK: ''`, which is placeholder mode: no
payment link is built and the checkout button stays off. Never commit the link.

A preview environment that has the Freebuff auth env vars
(`FREEBUFF_CLIENT_ID`, `FREEBUFF_ISSUER`, `APP_ORIGIN`) keeps the sign-in gate:
every page, asset and API route returns 401 when signed out.

## Settings Connor must fill before a real sale

1. `PAYPAL_LINK` secret in Sites → Secrets, set for the production and preview
   environments. It holds the studio's PayPal.me link; the value is never kept
   in this repo.
   - A PayPal.me link gets the order total appended, for example
     `https://paypal.me/YourName/19.99USD`.
   - A full `https://www.paypal.com/...` payment link also works; it opens as-is
     and the buyer enters the order total shown on the page.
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
- Links: public links live in the Links section of `assets/index.html`.
  `tests/site.test.mjs` pins each name, group and URL and rejects any private
  preview URL.

## Build, test, local preview

```sh
npm install
npm run build      # writes dist/worker.js
npm test           # node --test, builds the worker and the pack first
npm run serve      # local static preview on port 3000, not auth-gated, VM only
npm run pack       # rebuilds the wallpaper pack in pack/
```

The local `serve` script serves the static files with placeholder settings. The
real site is the Worker deployed from `sites.manifest.json`.

## Files

- `assets/` the static site: index.html, styles.css, app.js, shop.js, config.js,
  favicon.svg, robots.txt.
- `site.js` handlers: public hub and `/config.js` from `PAYPAL_LINK`, plus the
  signed-in preview handler (401 sign-in page, private headers, `/api/me`).
- `worker.js` Worker entry: public in production, sign-in gate when the preview
  auth env vars are set, bundled to `dist/worker.js`.
- `sites.manifest.json` deploy manifest for both environments.
- `tests/` node:test checks for the shop logic, the Worker handlers, the page,
  the hub nav, the Links section and the pack.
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
