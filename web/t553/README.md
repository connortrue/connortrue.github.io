# Bingerforge Dev Blog (T-553)

Fresh dev blog site for Connor True and the Bingerforge studio. Plain HTML, CSS
and JavaScript, no build step. Dark navy background, mint links, cards.

- `/` is the blog index, newest post first, with the four weekly dev posts and
  their dates, plus a short about line for Bingerforge.
- Each weekly post opens on its own page at `/blog/YYYY-MM-DD-weekly/`.
  The newest post is December 15 to 21, 2026.
- Phone friendly, keyboard friendly, screen reader friendly.

Private preview only. The Worker checks Sign in with Freebuff on every page and
asset, and returns 401 when signed out. Production is never deployed or
published until Connor says yes (rule 24.50).

## Files

- `assets/` the static site (index, posts, CSS, small JS).
- `worker.js` auth gate around the static assets.
- `sites.manifest.json` deploy manifest. It points at `dist/worker.js`, which
  `npm run build` makes.
- `scripts/bundle.mjs` builds `dist/worker.js` with esbuild.

## Deploy

```sh
npm install
npm run build
```

Then deploy `sites.manifest.json` to the preview environment only.
