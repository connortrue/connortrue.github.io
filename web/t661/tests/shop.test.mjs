import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addToOrder,
  buildOrderNote,
  buildPayPalUrl,
  changeQuantity,
  figCount,
  figSetPriceCents,
  figSetSavingCents,
  figsSubtotalCents,
  formatPayPalAmount,
  formatUsd,
  isPlaceholderMode,
  orderTotalCents,
  parsePayPalLink,
} from '../assets/shop.js'

const DUKE = { id: 'fig-shed-dog-duke', name: 'Shed Dog Duke', unitCents: 1199, kind: 'fig' }
const PACK = { id: 'digital-wallpaper-pack', name: 'Flikk Series 1 Wallpaper Pack', unitCents: 600, kind: 'pack' }
const TIP5 = { id: 'tip-5', name: 'Supporter tip', unitCents: 500, kind: 'tip' }
const TIP20 = { id: 'tip-20', name: 'Supporter tip', unitCents: 2000, kind: 'tip' }

test('placeholder mode is on when no valid https PayPal link is set', () => {
  for (const bad of ['', '   ', null, undefined, 'not a url', 'paypal.me/connor', 'http://paypal.me/connor']) {
    assert.equal(isPlaceholderMode(bad), true, `expected placeholder for ${String(bad)}`)
    assert.equal(parsePayPalLink(bad), null)
  }
  for (const bad of [
    'https://example.com/pay',
    'https://paypal.me.evil.example/connor',
    'https://paypal.com@evil.example/connor',
    'https://www.paypal.com.evil.example/pay',
    'javascript:alert(1)',
    'https://user:pass@paypal.me/connor',
  ]) {
    assert.equal(isPlaceholderMode(bad), true, `must reject ${bad}`)
  }
  for (const good of ['https://paypal.me/connor', 'https://www.paypal.com/paypalme/connor', 'https://www.paypal.com/ncp/payment/ABC123']) {
    assert.equal(isPlaceholderMode(good), false, `must accept ${good}`)
  }
})

test('PayPal.me links get the exact order total appended', () => {
  assert.equal(buildPayPalUrl('', 1800), null)
  assert.equal(buildPayPalUrl('https://paypal.me/connor', 1800), 'https://paypal.me/connor/18USD')
  assert.equal(buildPayPalUrl('https://paypal.me/connor/', 2300), 'https://paypal.me/connor/23USD')
  assert.equal(buildPayPalUrl('https://www.paypal.com/paypalme/connor', 2050), 'https://www.paypal.com/paypalme/connor/20.50USD')
  assert.equal(buildPayPalUrl('https://paypal.me/connor/99USD', 1800), 'https://paypal.me/connor/18USD')
  assert.equal(buildPayPalUrl('https://paypal.me/connor?utm=shop#top', 600), 'https://paypal.me/connor/6USD')
  assert.equal(buildPayPalUrl('https://paypal.me/connor', 1800, 'cad'), 'https://paypal.me/connor/18CAD')
  assert.equal(buildPayPalUrl('https://paypal.me/', 1800), null)
  assert.equal(buildPayPalUrl('https://paypal.me/connor', 0), null)
  assert.equal(buildPayPalUrl('https://paypal.me/connor', -500), null)
  assert.equal(buildPayPalUrl('https://paypal.me/connor', 1800, 'US'), null)
  assert.equal(buildPayPalUrl('http://paypal.me/connor', 1800), null)
})

test('full PayPal payment links open as-is', () => {
  assert.equal(
    buildPayPalUrl('https://www.paypal.com/ncp/payment/ABC123', 2700),
    'https://www.paypal.com/ncp/payment/ABC123',
  )
})

test('money and amount formatting', () => {
  assert.equal(formatUsd(1800), '$18')
  assert.equal(formatUsd(2050), '$20.50')
  assert.equal(formatUsd(5), '$0.05')
  assert.equal(formatUsd(0), '$0')
  assert.equal(formatUsd(NaN), '$0')
  assert.equal(formatPayPalAmount(2300), '23')
  assert.equal(formatPayPalAmount(2050), '20.50')
  assert.equal(formatPayPalAmount(0), null)
  assert.equal(formatPayPalAmount(-1), null)
  assert.equal(formatPayPalAmount(12.5), null)
})

test('sets of 2 or more figs follow the set price rule', () => {
  assert.equal(figSetPriceCents(0), null)
  assert.equal(figSetPriceCents(1), null)
  assert.equal(figSetPriceCents(2), 1999)
  assert.equal(figSetPriceCents(3), 2999)
  assert.equal(figSetPriceCents(4), 3999)
  assert.equal(figSetPriceCents(5), 4999)
  assert.equal(figSetPriceCents(6), 5999)
  assert.equal(figSetPriceCents(2.5), null)

  const names = ['Shed Dog Duke', 'Bolt Bucket Sal', 'Blue Ribbon Bea', 'Tractor Pull Ty', 'Graveyard Gus', 'Dispatch Dot']
  const order = names.map((name, i) => ({ id: `fig-${i}`, name, unitCents: 1199, kind: 'fig', qty: 1 }))
  for (const count of [2, 3, 4, 5, 6]) {
    const set = order.slice(0, count)
    assert.equal(figCount(set), count)
    assert.equal(orderTotalCents(set), figSetPriceCents(count), `${count} figs total`)
    assert.equal(figSetSavingCents(set), 1199 * count - figSetPriceCents(count), `${count} figs saving`)
    const digital = [
      { ...PACK, qty: 1 },
      { ...TIP5, qty: 1 },
    ]
    assert.equal(orderTotalCents([...set, ...digital]), figSetPriceCents(count) + 600 + 500, `${count} figs plus digital`)
  }
  // One fig pays the single price, not the set price.
  assert.equal(orderTotalCents(order.slice(0, 1)), 1199)
  assert.equal(figSetSavingCents(order.slice(0, 1)), 0)
  // Quantities count too: two copies of one mini make a 2-fig set.
  const doubles = addToOrder(addToOrder([], DUKE), DUKE)
  assert.equal(figCount(doubles), 2)
  assert.equal(figsSubtotalCents(doubles), 1199 * 2)
  assert.equal(orderTotalCents(doubles), 1999)
  // Digital items do not count toward a set.
  const onlyDigital = [PACK, TIP5, TIP20].map((item) => ({ ...item, qty: 1 }))
  assert.equal(figCount(onlyDigital), 0)
  assert.equal(orderTotalCents(onlyDigital), 600 + 500 + 2000)
})

test('the order adds up, merges the same item and removes lines at zero', () => {
  let lines = []
  assert.equal(orderTotalCents(lines), 0)
  lines = addToOrder(lines, DUKE)
  assert.equal(orderTotalCents(lines), 1199)
  lines = addToOrder(lines, DUKE)
  assert.equal(orderTotalCents(lines), 1999)
  lines = addToOrder(lines, PACK)
  lines = addToOrder(lines, TIP5)
  assert.equal(lines.length, 3)
  assert.equal(lines[0].qty, 2)
  assert.equal(figSetSavingCents(lines), 1199 * 2 - 1999)
  assert.equal(orderTotalCents(lines), 1999 + 600 + 500)
  assert.equal(orderTotalCents([]), 0)

  const original = lines
  lines = changeQuantity(lines, DUKE.id, -1)
  assert.equal(original[0].qty, 2, 'changeQuantity must not mutate the old order')
  assert.equal(lines[0].qty, 1)
  assert.equal(figSetSavingCents(lines), 0)
  assert.equal(orderTotalCents(lines), 1199 + 600 + 500)
  lines = changeQuantity(lines, DUKE.id, -1)
  assert.equal(lines.find((line) => line.id === DUKE.id), undefined)
  assert.equal(orderTotalCents(lines), 600 + 500)
  lines = changeQuantity(lines, 'missing', -1)
  assert.equal(orderTotalCents(lines), 1100)
})

test('the PayPal order note lists items, the set price, total and what the buyer must add', () => {
  let lines = addToOrder(addToOrder([], DUKE), TIP5)
  let note = buildOrderNote(lines)
  assert.match(note, /^Bingerforge Studio order: /)
  assert.match(note, /1x Shed Dog Duke \(\$11\.99 each, made to order\)/)
  assert.match(note, /1x Supporter tip \(\$5 each, tip\)/)
  assert.match(note, /Total: \$16\.99\./)
  assert.doesNotMatch(note, /Fig set price/)
  assert.match(note, /Shipping address: \[write your address here\]\./)
  assert.doesNotMatch(note, /Wallpaper pack email/)

  lines = addToOrder(addToOrder(addToOrder([], DUKE), DUKE), TIP20)
  note = buildOrderNote(lines)
  assert.match(note, /2x Shed Dog Duke \(\$11\.99 each, made to order\)/)
  assert.match(note, /Fig set price \(2 figs\): \$19\.99\./)
  assert.match(note, /Total: \$39\.99\./)

  lines = addToOrder(addToOrder([], PACK), TIP20)
  note = buildOrderNote(lines)
  assert.match(note, /1x Flikk Series 1 Wallpaper Pack \(\$6 each, digital\)/)
  assert.match(note, /Total: \$26\./)
  assert.match(note, /Wallpaper pack email: \[write your email here\]\./)
  assert.doesNotMatch(note, /Shipping address/)

  assert.equal(buildOrderNote([]), '')
  assert.equal(buildOrderNote(null), '')
})
