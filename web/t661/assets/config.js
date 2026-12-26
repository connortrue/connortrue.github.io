// ─────────────────────────────────────────────────────────────────────────────
// BINGERFORGE STUDIO — SHOP SETTINGS
//
// PAYPAL_LINK
//   Keep this '' in the repo. The live link comes from the Worker secret
//   PAYPAL_LINK (Sites → Secrets); the Worker serves it at /config.js.
//   With '' the shop stays in placeholder mode: no payment link is built and
//   the checkout button stays off. Only https links on paypal.com or
//   paypal.me are accepted. No card details are ever collected on this site.
//
// SHIPPING_INCLUDED
//   Shows the US shipping line in the order box only when set to true.
//   It is false now because Connor has not confirmed that fig prices include
//   standard shipping. Set it to true and edit SHIPPING_LINE to turn it on.
// ─────────────────────────────────────────────────────────────────────────────
export const SHOP_CONFIG = {
  PAYPAL_LINK: '',
  CURRENCY: 'USD',
  SHIPPING_INCLUDED: false,
  SHIPPING_LINE: 'Fig prices include standard shipping in the US; ask before ordering from outside the US.',
}
