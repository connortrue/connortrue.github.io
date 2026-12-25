// ─────────────────────────────────────────────────────────────────────────────
// BINGERFORGE STUDIO — SETTINGS CONNOR FILLS IN BEFORE A REAL SALE
//
// PAYPAL_LINK
//   Paste your PayPal.me link here, for example:
//       PAYPAL_LINK: 'https://paypal.me/YourName',
//   The shop adds the order total to a PayPal.me link, like
//   https://paypal.me/YourName/19.99USD, so the buyer sees the exact amount.
//   A full https://www.paypal.com/... payment link also works; it opens as-is
//   and the buyer checks the order total shown on the page.
//
//   Leave it as '' to stay in placeholder mode. Placeholder mode cannot take
//   money: the checkout button stays off and no payment link is built.
//   Only https links on paypal.com or paypal.me are accepted. No card details
//   are ever collected on this site.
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
