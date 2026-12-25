import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (rel) => fileURLToPath(new URL(rel, import.meta.url))
const read = (rel) => readFileSync(path(rel), 'utf8')

const html = read('../assets/index.html')
const css = read('../assets/styles.css')
const configJs = read('../assets/config.js')
const robotsTxt = read('../assets/robots.txt')
const readme = read('../README.md')
const appJs = read('../assets/app.js')
const manifest = JSON.parse(read('../sites.manifest.json'))
const pkg = JSON.parse(read('../package.json'))

const IDS = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
const text = html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&[a-z#0-9]+;/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim()

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`))
  return m ? m[1] : ''
}

const MINIS_URL = 'https://minifig-idler-t-659-private-2gdy7i-preview.freebuff.site'
const CHESS_URL = 'https://flikk-chess-t-634-private-vzynvh-preview.freebuff.site'
const REF_URL = 'https://freebuff.com/?ref=ref-73635b0c-3f75-4d77-8998-00a740d82abc'

test('private preview markers and no public indexing', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive" \/>/)
  assert.equal(robotsTxt.trim(), 'User-agent: *\nDisallow: /')
  assert.doesNotMatch(html, /rel="canonical"|og:url|sitemap/i)
  assert.doesNotMatch(html + css + appJs, /goatcounter|google-analytics|gtag\(|plausible|umami/i)
})

test('page is self-contained with no third-party fonts, scripts or images', () => {
  const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0])
  assert.equal(scripts.length, 1)
  assert.match(scripts[0], /type="module"/)
  assert.match(scripts[0], /src="\/app\.js"/)
  for (const m of html.matchAll(/<(?:link|img)\b[^>]*(?:href|src)="([^"]+)"/g)) {
    assert.ok(m[1].startsWith('/'), `asset should be local: ${m[1]}`)
  }
  assert.doesNotMatch(html + css, /fonts\.googleapis|fonts\.gstatic|cdn\.|unpkg|jsdelivr/i)
  assert.doesNotMatch(css, /@import|url\(\s*['"]?https?:/i)
})

test('payments start in placeholder mode and cannot take money', () => {
  assert.match(configJs, /PAYPAL_LINK:\s*''/)
  assert.match(html, /Preview mode — payments off/)
  assert.match(
    html,
    /Payments are off in this preview\. This shop cannot take money until the studio sets its PayPal link\./,
  )
  assert.match(html, /<button[^>]*id="paypal-off"[^>]*disabled/)
  assert.doesNotMatch(html, /href="https?:\/\/(?:www\.)?paypal\./i)
  assert.doesNotMatch(html, /paypal\.me/i)
  assert.doesNotMatch(html, /<input\b|<textarea\b|<select\b/i)
  const forms = [...html.matchAll(/<form\b[^>]*>/g)].map((m) => m[0])
  assert.equal(forms.length, 1)
  assert.match(forms[0], /method="post"/)
  assert.match(forms[0], /action="\/auth\/freebuff\/signout"/)
  assert.doesNotMatch(text, /\bCVV\b|\bCVC\b|card number|credit card/i)
  assert.match(text, /PayPal only — no card details are entered on this site\./)
})

test('Flikk lineup cards have one Play link each and only the referral link is external too', () => {
  assert.equal(html.split(MINIS_URL).length - 1, 1)
  assert.equal(html.split(CHESS_URL).length - 1, 1)
  assert.match(
    html,
    new RegExp(`<a\\s+class="btn btn-primary btn-play"\\s+href="${MINIS_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+target="_blank"\\s+rel="noopener noreferrer"`),
  )
  assert.match(
    html,
    new RegExp(`<a\\s+class="btn btn-primary btn-play"\\s+href="${CHESS_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+target="_blank"\\s+rel="noopener noreferrer"`),
  )
  assert.match(html, /Mini fig idle game[\s\S]{0,200}Flikk Minis/)
  assert.match(html, /PS1-style chess game[\s\S]{0,200}Flikk Chess/)
  assert.match(text, /Play Flikk Minis/)
  assert.match(text, /Play Flikk Chess/)
  assert.match(text, /Private preview · Sign in with Freebuff/)
  const external = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).sort()
  assert.deepEqual(external, [CHESS_URL, REF_URL, MINIS_URL].sort())
})

test('Series 1: Small Town Grit lists all six figs in lineup order with names and rarities', () => {
  assert.match(html, /<h2 id="shop-title">Series 1: Small Town Grit<\/h2>/)
  const cards = [...html.matchAll(/<article class="card fig-card"[\s\S]*?<\/article>/g)].map((m) => m[0])
  assert.equal(cards.length, 6)
  const expected = [
    ['Shed Dog Duke', 'Common', 'Back Shed', '55 mm tall', 'PLA · tan', '$11.99', '1199', 'fig-shed-dog-duke'],
    ['Bolt Bucket Sal', 'Common', 'Back Shed', '60 mm tall', 'PLA · denim blue', '$11.99', '1199', 'fig-bolt-bucket-sal'],
    ['Blue Ribbon Bea', 'Uncommon', 'County Fair', '65 mm tall', 'PLA · cream', '$11.99', '1199', 'fig-blue-ribbon-bea'],
    ['Tractor Pull Ty', 'Uncommon', 'County Fair', '70 mm tall', 'PLA · tractor green', '$11.99', '1199', 'fig-tractor-pull-ty'],
    ['Graveyard Gus', 'Rare', 'Night Shift', '70 mm tall', 'PLA · safety yellow', '$11.99', '1199', 'fig-graveyard-gus'],
    ['Dispatch Dot', 'Epic', 'Night Shift', '75 mm tall', 'PLA · cream', '$11.99', '1199', 'fig-dispatch-dot'],
  ]
  let last = -1
  expected.forEach(([name, rarity, phase, size, print, price, cents, id], i) => {
    const card = cards[i]
    assert.ok(card.includes(`>${name}<`), `${name} name`)
    assert.ok(card.includes(`class="rarity rarity-${rarity.toLowerCase()}">${rarity}<`), `${name} rarity`)
    assert.ok(card.includes(`class="fig-phase">${phase}<`), `${name} phase`)
    assert.ok(card.includes(`<li>${size}</li>`), `${name} size`)
    assert.ok(card.includes(`<li>${print}</li>`), `${name} print colour`)
    assert.ok(card.includes(`<span class="price-num">${price}</span>`), `${name} price`)
    assert.ok(card.includes('<s>$12</s> list'), `${name} $12 list price`)
    assert.ok(card.includes('made to order'), `${name} made to order note`)
    assert.ok(card.includes(`data-product-id="${id}"`), `${name} id`)
    assert.ok(card.includes(`data-unit-cents="${cents}"`), `${name} cents`)
    assert.ok(card.includes('data-kind="fig"'), `${name} kind`)
    assert.ok(card.includes(`aria-label="Add ${name} to order"`), `${name} add label`)
    const at = html.indexOf(`>${name}<`)
    assert.ok(at > last, `${name} is in lineup order`)
    last = at
  })
  assert.equal((html.match(/made to order/g) || []).length >= 7, true)
})

test('two digital picks need no printing or shipping', () => {
  assert.match(html, /Digital picks — no printing, no shipping/)
  const cards = [...html.matchAll(/<article class="card digital-card"[\s\S]*?<\/article>/g)].map((m) => m[0])
  assert.equal(cards.length, 2)
  const [pack, tip] = cards
  assert.match(pack, /Flikk Series 1 Wallpaper Pack/)
  assert.ok(pack.includes('<span class="price-num">$6</span>'))
  assert.match(pack, /no printing, no shipping/i)
  assert.ok(pack.includes('data-product-id="digital-wallpaper-pack"'))
  assert.ok(pack.includes('data-unit-cents="600"'))
  assert.ok(pack.includes('data-kind="pack"'))
  assert.match(tip, /Supporter Tip Jar/)
  assert.match(tip, /No goods, no shipping/)
  const tips = [...tip.matchAll(/data-product-id="tip-(\d+)"[\s\S]*?data-unit-cents="(\d+)"/g)].map((m) => [m[1], m[2]])
  assert.deepEqual(tips, [
    ['3', '300'],
    ['5', '500'],
    ['10', '1000'],
    ['20', '2000'],
  ])
})

test('set pricing is on the page: $59.99 full set and the set rule for any size', () => {
  const start = html.indexOf('<div class="card set-card" id="set">')
  const end = html.indexOf('<h3 class="shop-subhead" id="digital-title">')
  assert.ok(start > 0 && end > start, 'set card sits above the digital picks')
  const set = html.slice(start, end)
  assert.match(set, /Any 2 or more figs get the set price\./)
  assert.ok(set.includes('<span class="price-num">$59.99</span>'), 'full set price')
  assert.ok(set.includes('all 6 figs · full set'), 'full set label')
  assert.ok(
    set.includes('2 figs $19.99 · 3 figs $29.99 · 4 figs $39.99 · 5 figs $49.99 · all 6 $59.99'),
    'set price list',
  )
  assert.match(set, /<button[^>]*type="button"[^>]*data-add-set[^>]*>[\s\S]*?Add all 6 figs[\s\S]*?<\/button>/)
  assert.match(set, /aria-label="Add all six Series 1 minis to order"/)
})

test('the US shipping line is a setting and is off until Connor confirms it', () => {
  assert.match(configJs, /SHIPPING_INCLUDED:\s*false/)
  assert.match(
    configJs,
    /SHIPPING_LINE:\s*'Fig prices include standard shipping in the US; ask before ordering from outside the US\.'/,
  )
  assert.doesNotMatch(text, /include standard shipping/i)
  assert.match(
    html,
    /Prices in USD\. <span id="shipping-line" hidden><\/span>PayPal only — no card details are entered on this site\./,
  )
})

test('every add-to-order button carries valid product data', () => {
  const buttons = [...html.matchAll(/<button\b[^>]*data-add-product[^>]*>/g)].map((m) => m[0])
  assert.equal(buttons.length, 11)
  const ids = new Set()
  for (const button of buttons) {
    const id = attr(button, 'data-product-id')
    assert.ok(id && !ids.has(id), `unique product id: ${id}`)
    ids.add(id)
    assert.ok(attr(button, 'data-product-name').length > 1, `${id} name`)
    const cents = Number(attr(button, 'data-unit-cents'))
    assert.ok(Number.isInteger(cents) && cents > 0, `${id} cents`)
    assert.ok(['fig', 'pack', 'tip'].includes(attr(button, 'data-kind')), `${id} kind`)
    assert.match(button, /type="button"/, `${id} is a plain button`)
    assert.ok(attr(button, 'aria-label').length > 3, `${id} aria-label`)
    if (attr(button, 'data-kind') === 'fig') {
      assert.equal(cents, 1199, `${id} sale price`)
      assert.equal(attr(button, 'data-list-cents'), '1200', `${id} list price`)
    }
  }
  const setButtons = [...html.matchAll(/<button\b[^>]*data-add-set[^>]*>/g)].map((m) => m[0])
  assert.equal(setButtons.length, 1)
})

test('footer carries the referral link and All Rights Reserved', () => {
  const footer = (html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/) || [''])[0]
  assert.ok(footer.includes(`href="${REF_URL}"`), 'referral link in footer')
  assert.match(footer, /rel="noopener"/)
  assert.match(footer, /All Rights Reserved/)
  assert.match(footer, /© 2026 Connor True/)
  assert.match(footer, /Private preview\. Sign in required\. Not indexed\./)
  assert.match(footer, /action="\/auth\/freebuff\/signout"/)
  for (const rel of [
    '../assets/index.html',
    '../assets/config.js',
    '../assets/shop.js',
    '../assets/app.js',
    '../assets/styles.css',
    '../site.js',
    '../worker.js',
    '../README.md',
  ]) {
    assert.doesNotMatch(read(rel), /\bCC BY\b/i, `${rel} must not claim CC BY`)
  }
})

test('page copy is plain, clean and says nothing about other projects or tickets', () => {
  assert.doesNotMatch(html, /\bT-\d{2,4}\b/)
  const banned =
    /\b(pokemon|pokémon|aetherfall|rust rally|salvage run|revvl|belfry|godot|horizon studio|local ai|etsy|ticket|tickets|lineup doc|faith|god|jesus|christ|church|pray|prayer|bible|scripture|gospel|worship|heaven|bless|blessed|nsfw|adult|nude|nudity|erotic|sexual|sex|porn|onlyfans|fetish)\b/i
  const hit = text.match(banned)
  assert.equal(hit, null, `found banned wording: ${hit && hit[0]}`)
  assert.match(text, /small-town grit/i)
  assert.match(text, /PS1-era/i)
  assert.match(text, /Serious about games/i)
})

test('page structure, ids and local assets are consistent', () => {
  assert.match(html, /<html lang="en">/)
  assert.equal((html.match(/<h1\b/g) || []).length, 1)
  assert.match(html, /<title>Bingerforge — small-town games with PS1 grit<\/title>/)
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1" \/>/)
  assert.ok(IDS.has('main'))
  const allIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(allIds).size, allIds.length, 'ids must be unique')
  for (const m of html.matchAll(/aria-labelledby="([^"]+)"/g)) assert.ok(IDS.has(m[1]), `aria-labelledby ${m[1]}`)
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(IDS.has(m[1]), `anchor #${m[1]}`)
  for (const m of appJs.matchAll(/\$\('([^']+)'\)/g)) assert.ok(IDS.has(m[1]), `app.js id ${m[1]}`)
  for (const m of html.matchAll(/(?:href|src)="\/([^"#]+)"/g)) {
    const p = m[1].split('?')[0]
    if (p.startsWith('auth/')) continue
    assert.ok(existsSync(path(`../assets/${p}`)), `asset /${p}`)
  }
  assert.ok(existsSync(path('../assets/config.js')))
  assert.ok(existsSync(path('../assets/shop.js')))
})

test('the Flikk Series 1 Wallpaper Pack files are ready in pack/', () => {
  const ids = [
    'shed-dog-duke',
    'bolt-bucket-sal',
    'blue-ribbon-bea',
    'tractor-pull-ty',
    'graveyard-gus',
    'dispatch-dot',
  ]
  for (const id of ids) {
    const file = path(`../pack/flikk-series-1-wallpapers/flikk-${id}-1920x1080.png`)
    assert.ok(existsSync(file), file)
    const png = readFileSync(file)
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${id} PNG signature`)
    assert.equal(png.readUInt32BE(16), 1920, `${id} width`)
    assert.equal(png.readUInt32BE(20), 1080, `${id} height`)
  }
  const zip = path('../pack/flikk-series-1-wallpapers.zip')
  assert.ok(existsSync(zip), 'wallpaper pack zip')
  assert.ok(statSync(zip).size > 1000, 'zip has content')
  assert.equal(existsSync(path('../assets/flikk-series-1-wallpapers.zip')), false, 'pack stays out of assets')
  assert.match(readme, /flikk-series-1-wallpapers\.zip/)
})

test('build output, manifest and docs are present', () => {
  assert.equal(manifest.entrypoint, 'dist/worker.js')
  assert.equal(manifest.assetsDirectory, 'assets')
  assert.equal(manifest.spa, false)
  assert.equal(manifest.modules[0].path, 'dist/worker.js')
  assert.ok(existsSync(path('../dist/worker.js')), 'built worker exists (npm test builds first)')
  assert.ok(statSync(path('../dist/worker.js')).size > 1000)
  assert.doesNotMatch(read('../dist/worker.js'), /sourceMappingURL/)
  assert.equal(pkg.name, 't661-bingerforge-studio-shop')
  assert.match(pkg.scripts.test, /node --test/)
  assert.match(pkg.scripts.pretest, /npm run build/)
  assert.ok(existsSync(path('../package-lock.json')), 'package-lock.json is committed')
  for (const needle of ['PAYPAL_LINK', 'placeholder mode', 'All Rights Reserved', 'private preview', 'Sign in with Freebuff']) {
    assert.match(readme, new RegExp(needle, 'i'), `README covers ${needle}`)
  }
})
