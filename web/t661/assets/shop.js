// Pure shop and PayPal helpers for the Bingerforge studio shop.
// No DOM and no network here, so the browser and the tests share one copy.

export const PAYPAL_HOSTS = ['paypal.me', 'www.paypal.me', 'paypal.com', 'www.paypal.com']

/** Return a normalized URL for a valid https PayPal link, or null. */
export function parsePayPalLink(link) {
  if (typeof link !== 'string') return null
  const raw = link.trim()
  if (raw === '') return null
  let url
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  if (url.username !== '' || url.password !== '') return null
  if (!PAYPAL_HOSTS.includes(url.hostname.toLowerCase())) return null
  return url
}

/** True while no valid PayPal link is set. Placeholder mode cannot take money. */
export function isPlaceholderMode(link) {
  return parsePayPalLink(link) === null
}

function isPayPalMe(url) {
  return /(^|\.)paypal\.me$/i.test(url.hostname) || /^\/paypalme(\/|$)/i.test(url.pathname)
}

function payPalMeBase(url) {
  const parts = url.pathname.split('/').filter(Boolean)
  if (/^paypalme$/i.test(parts[0] ?? '')) {
    return parts[1] ? `/paypalme/${parts[1]}` : null
  }
  return parts[0] ? `/${parts[0]}` : null
}

/** Turn cents into the amount part of a PayPal.me link: 2300 -> "23", 2050 -> "20.50". */
export function formatPayPalAmount(totalCents) {
  if (!Number.isInteger(totalCents) || totalCents <= 0) return null
  if (totalCents % 100 === 0) return String(totalCents / 100)
  return (totalCents / 100).toFixed(2)
}

/**
 * Build the PayPal URL for an order total.
 * PayPal.me links get /<amount><CURRENCY> appended, for example /23USD.
 * Other https paypal.com payment links open as-is; the buyer checks the total
 * shown in the order summary.
 * Returns null in placeholder mode or with a bad total.
 */
export function buildPayPalUrl(link, totalCents, currency = 'USD') {
  const url = parsePayPalLink(link)
  const amount = formatPayPalAmount(totalCents)
  if (!url || !amount) return null
  const code = String(currency || 'USD').toUpperCase()
  if (!/^[A-Z]{3}$/.test(code)) return null
  if (!isPayPalMe(url)) return url.toString()
  const base = payPalMeBase(url)
  if (!base) return null
  const result = new URL(url.toString())
  result.pathname = `${base}/${amount}${code}`
  result.search = ''
  result.hash = ''
  return result.toString()
}

export function formatUsd(cents) {
  if (!Number.isInteger(cents)) return '$0'
  if (cents % 100 === 0) return `$${cents / 100}`
  return `$${(cents / 100).toFixed(2)}`
}

export function lineTotalCents(line) {
  return line.unitCents * line.qty
}

/** Total number of minifigs in the order, counting each copy. */
export function figCount(lines) {
  return lines.filter((line) => line.kind === 'fig').reduce((n, line) => n + line.qty, 0)
}

/** Fig subtotal at the single-fig price, before any set saving. */
export function figsSubtotalCents(lines) {
  return lines.filter((line) => line.kind === 'fig').reduce((sum, line) => sum + lineTotalCents(line), 0)
}

/**
 * Set price for a set of figQty figs: $10 a fig (the $9.60 a fig set rate
 * rounded up), then one cent off the total.
 * 2 figs -> $19.99, 3 -> $29.99, 4 -> $39.99, 5 -> $49.99, all 6 -> $59.99.
 * Returns null for fewer than 2 figs; those pay the single-fig price.
 */
export const SET_FIG_CENTS = 1000
export function figSetPriceCents(figQty) {
  if (!Number.isInteger(figQty) || figQty < 2) return null
  return figQty * SET_FIG_CENTS - 1
}

/** Money off from the set price. Zero for fewer than 2 figs. */
export function figSetSavingCents(lines) {
  const setPrice = figSetPriceCents(figCount(lines))
  if (setPrice === null) return 0
  return Math.max(0, figsSubtotalCents(lines) - setPrice)
}

export function orderTotalCents(lines) {
  const setPrice = figSetPriceCents(figCount(lines))
  const rest = lines.filter((line) => line.kind !== 'fig').reduce((sum, line) => sum + lineTotalCents(line), 0)
  return rest + (setPrice === null ? figsSubtotalCents(lines) : setPrice)
}

/** Add one unit of a product to the order. Returns a new array. */
export function addToOrder(lines, product) {
  const existing = lines.find((line) => line.id === product.id)
  if (existing) {
    return lines.map((line) =>
      line.id === product.id ? { ...line, qty: Math.min(line.qty + 1, 99) } : line,
    )
  }
  return [...lines, { ...product, qty: 1 }]
}

/** Change a line's quantity by delta. Removes the line at zero. Returns a new array. */
export function changeQuantity(lines, id, delta) {
  return lines.flatMap((line) => {
    if (line.id !== id) return [line]
    const qty = line.qty + delta
    if (qty <= 0) return []
    return [{ ...line, qty: Math.min(qty, 99) }]
  })
}

/** Plain-text note the buyer pastes into PayPal's note field. */
export function buildOrderNote(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return ''
  const items = lines.map((line) => {
    const kind = line.kind === 'fig' ? 'made to order' : line.kind === 'pack' ? 'digital' : 'tip'
    return `${line.qty}x ${line.name} (${formatUsd(line.unitCents)} each, ${kind})`
  })
  const figs = figCount(lines)
  const setPrice = figSetPriceCents(figs)
  const setNote = setPrice === null ? '' : ` Fig set price (${figs} figs): ${formatUsd(setPrice)}.`
  const parts = [
    `Bingerforge Studio order: ${items.join('; ')}.${setNote} Total: ${formatUsd(orderTotalCents(lines))}.`,
  ]
  if (figs > 0) parts.push('Shipping address: [write your address here].')
  if (lines.some((line) => line.kind === 'pack')) parts.push('Wallpaper pack email: [write your email here].')
  return parts.join(' ')
}
