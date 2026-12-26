// Bingerforge Studio Shop — browser behaviour.
// All money logic lives in shop.js; this file only wires the DOM.
import { SHOP_CONFIG } from './config.js'
import {
  addToOrder,
  buildOrderNote,
  buildPayPalUrl,
  changeQuantity,
  figCount,
  figSetSavingCents,
  formatUsd,
  isPlaceholderMode,
  lineTotalCents,
  orderTotalCents,
} from './shop.js'

const state = { lines: [] }
const $ = (id) => document.getElementById(id)

const ui = {
  addButtons: Array.from(document.querySelectorAll('[data-add-product]')),
  setButtons: Array.from(document.querySelectorAll('[data-add-set]')),
  shopMode: $('shop-mode'),
  shopModeText: $('shop-mode-text'),
  orderEmpty: $('order-empty'),
  orderLines: $('order-lines'),
  orderTotal: $('order-total'),
  orderTotalValue: $('order-total-value'),
  orderSaving: $('order-saving'),
  orderSavingLabel: $('order-saving-label'),
  orderSavingValue: $('order-saving-value'),
  orderNoteWrap: $('order-note-wrap'),
  orderNote: $('order-note'),
  copyNote: $('copy-note'),
  copyStatus: $('copy-status'),
  previewOff: $('preview-off'),
  paypalOff: $('paypal-off'),
  paypalLink: $('paypal-link'),
  orderHelp: $('order-help'),
  orderStatus: $('order-status'),
  shippingLine: $('shipping-line'),
  signedInUser: $('signed-in-user'),
}

const KIND_LABEL = { fig: 'made to order', pack: 'digital', tip: 'tip' }
const placeholder = isPlaceholderMode(SHOP_CONFIG.PAYPAL_LINK)

function productFromButton(button) {
  return {
    id: button.dataset.productId,
    name: button.dataset.productName,
    unitCents: Number(button.dataset.unitCents),
    kind: button.dataset.kind,
  }
}

function announce(message) {
  if (ui.orderStatus) ui.orderStatus.textContent = message
}

function setCheckoutState(totalCents) {
  if (ui.shopMode && ui.shopModeText) {
    ui.shopModeText.textContent = placeholder ? 'Preview mode — payments off' : 'PayPal checkout on'
    ui.shopMode.classList.toggle('is-live', !placeholder)
  }
  if (ui.previewOff) ui.previewOff.hidden = !placeholder

  if (placeholder) {
    if (ui.orderHelp) ui.orderHelp.hidden = true
    if (ui.paypalOff) {
      ui.paypalOff.hidden = false
      ui.paypalOff.disabled = true
      ui.paypalOff.textContent = 'Payments off — preview'
    }
    if (ui.paypalLink) {
      ui.paypalLink.hidden = true
      ui.paypalLink.removeAttribute('href')
    }
    return
  }

  const url = totalCents > 0 ? buildPayPalUrl(SHOP_CONFIG.PAYPAL_LINK, totalCents, SHOP_CONFIG.CURRENCY) : null
  if (!url) {
    if (ui.orderHelp) ui.orderHelp.hidden = true
    if (ui.paypalOff) {
      ui.paypalOff.hidden = false
      ui.paypalOff.disabled = true
      ui.paypalOff.textContent = totalCents > 0 ? 'PayPal link not valid' : 'Add an item to pay'
    }
    if (ui.paypalLink) {
      ui.paypalLink.hidden = true
      ui.paypalLink.removeAttribute('href')
    }
    return
  }

  if (ui.paypalOff) ui.paypalOff.hidden = true
  if (ui.orderHelp) ui.orderHelp.hidden = false
  if (ui.paypalLink) {
    ui.paypalLink.hidden = false
    ui.paypalLink.href = url
    ui.paypalLink.textContent = `Pay ${formatUsd(totalCents)} with PayPal`
  }
}

function makeQuantityButton(line, delta) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'qty-btn'
  button.dataset.qty = String(delta)
  button.dataset.lineId = line.id
  button.setAttribute('aria-label', delta > 0 ? `Add one ${line.name}` : `Remove one ${line.name}`)
  button.textContent = delta > 0 ? '+' : '−'
  return button
}

function renderLine(line) {
  const item = document.createElement('li')
  item.className = 'order-line'

  const info = document.createElement('div')
  info.className = 'order-line-info'
  const name = document.createElement('span')
  name.className = 'order-line-name'
  name.textContent = line.name
  const meta = document.createElement('span')
  meta.className = 'order-line-meta'
  meta.textContent = `${formatUsd(line.unitCents)} each · ${KIND_LABEL[line.kind] || 'item'}`
  info.append(name, meta)

  const controls = document.createElement('div')
  controls.className = 'order-line-controls'
  const qty = document.createElement('span')
  qty.className = 'qty-num'
  qty.textContent = String(line.qty)
  controls.append(makeQuantityButton(line, -1), qty, makeQuantityButton(line, 1))

  const total = document.createElement('span')
  total.className = 'order-line-total'
  total.textContent = formatUsd(lineTotalCents(line))

  item.append(info, controls, total)
  return item
}

function render() {
  const total = orderTotalCents(state.lines)
  const empty = state.lines.length === 0
  const figQty = figCount(state.lines)
  const saving = figSetSavingCents(state.lines)
  if (ui.orderEmpty) ui.orderEmpty.hidden = !empty
  if (ui.orderLines) ui.orderLines.replaceChildren(...state.lines.map(renderLine))
  if (ui.orderSaving) ui.orderSaving.hidden = saving <= 0
  if (ui.orderSavingLabel) ui.orderSavingLabel.textContent = saving > 0 ? `Set price (${figQty} figs)` : ''
  if (ui.orderSavingValue) ui.orderSavingValue.textContent = saving > 0 ? `−${formatUsd(saving)}` : ''
  if (ui.orderTotal) ui.orderTotal.hidden = empty
  if (ui.orderTotalValue) ui.orderTotalValue.textContent = formatUsd(total)
  if (ui.orderNoteWrap) ui.orderNoteWrap.hidden = empty
  if (ui.orderNote) ui.orderNote.textContent = buildOrderNote(state.lines)
  if (ui.copyNote) ui.copyNote.disabled = empty
  if (ui.copyStatus && empty) ui.copyStatus.textContent = ''
  if (ui.shippingLine) {
    const shipping = typeof SHOP_CONFIG.SHIPPING_LINE === 'string' ? SHOP_CONFIG.SHIPPING_LINE.trim() : ''
    const showShipping = SHOP_CONFIG.SHIPPING_INCLUDED === true && shipping !== ''
    ui.shippingLine.hidden = !showShipping
    ui.shippingLine.textContent = showShipping ? `${shipping} ` : ''
  }
  setCheckoutState(total)
}

for (const button of ui.addButtons) {
  button.addEventListener('click', () => {
    const product = productFromButton(button)
    if (!product.id || !Number.isInteger(product.unitCents) || product.unitCents <= 0) return
    state.lines = addToOrder(state.lines, product)
    render()
    announce(`Added ${product.name} (${formatUsd(product.unitCents)}) to your order.`)
  })
}

for (const button of ui.setButtons) {
  button.addEventListener('click', () => {
    const figs = ui.addButtons.filter((addButton) => addButton.dataset.kind === 'fig')
    if (figs.length === 0) return
    for (const figButton of figs) state.lines = addToOrder(state.lines, productFromButton(figButton))
    render()
    announce(`Added all ${figs.length} Series 1 minis to your order.`)
  })
}

if (ui.orderLines) {
  ui.orderLines.addEventListener('click', (event) => {
    const button = event.target.closest('[data-qty]')
    if (!button) return
    const delta = Number(button.dataset.qty)
    const id = button.dataset.lineId
    state.lines = changeQuantity(state.lines, id, delta)
    render()
    announce('Order updated.')
  })
}

if (ui.copyNote) {
  ui.copyNote.addEventListener('click', async () => {
    const note = buildOrderNote(state.lines)
    if (!note) return
    let ok = false
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(note)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) {
      try {
        const field = document.createElement('textarea')
        field.value = note
        field.setAttribute('readonly', '')
        field.className = 'offscreen-field'
        document.body.appendChild(field)
        field.select()
        ok = document.execCommand('copy')
        document.body.removeChild(field)
      } catch {
        ok = false
      }
    }
    if (ui.copyStatus) {
      ui.copyStatus.textContent = ok
        ? 'Copied. Paste it into PayPal’s note field.'
        : 'Could not copy. Select the note above and copy it.'
    }
  })
}

async function showSignedInUser() {
  if (!ui.signedInUser) return
  try {
    const res = await fetch('/api/me', {
      headers: { accept: 'application/json' },
      credentials: 'same-origin',
    })
    if (!res.ok) return
    const data = await res.json()
    const user = data && data.user
    if (!user) return
    const name = typeof user.name === 'string' ? user.name.trim() : ''
    const email = typeof user.email === 'string' ? user.email.trim() : ''
    ui.signedInUser.textContent = `Signed in as ${name || email || 'Freebuff user'}`
    ui.signedInUser.hidden = false
  } catch {
    // Display only. The server still gates every request.
  }
}

function initHubNav() {
  const navLinks = Array.from(document.querySelectorAll('[data-hub-nav]'))
  if (navLinks.length === 0) return
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.hubNav))
    .filter((section) => section !== null)
  if (sections.length === 0) return

  function setActive(id) {
    for (const link of navLinks) {
      const on = link.dataset.hubNav === id
      link.classList.toggle('is-active', on)
      if (on) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
  }

  function currentId() {
    const doc = document.documentElement
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      return sections[sections.length - 1].id
    }
    const line = window.scrollY + Math.min(window.innerHeight * 0.35, 260)
    let active = sections[0].id
    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY
      if (top <= line) active = section.id
    }
    return active
  }

  let ticking = false
  function update() {
    setActive(currentId())
  }
  function onScroll() {
    if (ticking) return
    ticking = true
    window.requestAnimationFrame(() => {
      ticking = false
      update()
    })
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  window.addEventListener('hashchange', update)
  for (const link of navLinks) {
    link.addEventListener('click', () => setActive(link.dataset.hubNav))
  }
  update()
}

render()
initHubNav()
showSignedInUser()
