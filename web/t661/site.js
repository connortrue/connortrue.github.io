// Bingerforge Studio hub — request handlers.
//
// createPublicHandler serves the public hub in production: no sign-in, the
// static assets, and a live /config.js built from the PAYPAL_LINK secret.
// createSiteHandler keeps the Sign in with Freebuff gate for a private
// preview environment that has the auth env vars set.

import { SHOP_CONFIG } from './assets/config.js'
import { parsePayPalLink } from './assets/shop.js'

const CONFIG_PATH = '/config.js'

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
}

const PUBLIC_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

const PAGE_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ')

const LOGIN_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'"

function localReturnPath(url) {
  const path = url.pathname + url.search
  // Only same-site paths. Refuse protocol-relative paths like //evil.example.
  if (!path.startsWith('/') || path.startsWith('//')) return '/'
  return path
}

export function loginPage(returnPath = '/') {
  const safe = typeof returnPath === 'string' && returnPath.startsWith('/') && !returnPath.startsWith('//') ? returnPath : '/'
  const back = encodeURIComponent(safe)
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="color-scheme" content="dark">
<title>Bingerforge Studio — private preview</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#0b1020;color:#eef2f8}
  main{width:100%;max-width:520px;background:#101a30;border:2px solid #2c3c5c;border-radius:10px;box-shadow:6px 6px 0 rgba(3,6,14,.85);padding:28px}
  .kicker{margin:0 0 8px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#ffb454}
  h1{margin:0 0 12px;font-size:28px;line-height:1.15;letter-spacing:-.01em}
  p{margin:0 0 14px;color:#d6def0;line-height:1.6}
  a.btn{display:inline-block;margin-top:6px;padding:13px 20px;border-radius:8px;background:#7fffd4;color:#06231c;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}
  a.btn:hover{background:#b5ffec}
  .fine{margin:18px 0 0;padding-top:14px;border-top:1px solid #2c3c5c;font-size:13px;color:#9fb4c8}
</style>
</head>
<body>
<main>
  <p class="kicker">Bingerforge Studio</p>
  <h1>Private preview</h1>
  <p>This studio page and shop are in private preview. Sign in with Freebuff to open them.</p>
  <a class="btn" href="/auth/freebuff/signin?returnTo=${back}">Sign in with Freebuff</a>
  <p class="fine">Private preview. Not indexed.</p>
</main>
</body>
</html>`
}

/** The live shop settings: repo config plus the PAYPAL_LINK secret when valid. */
export function shopConfig(env) {
  const raw = env && typeof env.PAYPAL_LINK === 'string' ? env.PAYPAL_LINK.trim() : ''
  const link = parsePayPalLink(raw) ? raw : ''
  return { ...SHOP_CONFIG, PAYPAL_LINK: link }
}

/** Browser module for /config.js, built at request time from the environment. */
export function configJs(env) {
  return `export const SHOP_CONFIG = ${JSON.stringify(shopConfig(env), null, 2)}\n`
}

function configResponse(env, baseHeaders) {
  return new Response(configJs(env), {
    status: 200,
    headers: {
      ...baseHeaders,
      'Cache-Control': 'no-store',
      'Content-Type': 'text/javascript; charset=utf-8',
    },
  })
}

function methodNotAllowed(baseHeaders) {
  return new Response(null, { status: 405, headers: { ...baseHeaders, Allow: 'GET, HEAD' } })
}

function isConfigRead(request, url) {
  return url.pathname === CONFIG_PATH && (request.method === 'GET' || request.method === 'HEAD')
}

/** Public production handler: every visitor gets the hub, with no sign-in. */
export function createPublicHandler() {
  return async (request, env) => {
    const url = new URL(request.url)

    if (url.pathname === CONFIG_PATH) {
      if (!isConfigRead(request, url)) return methodNotAllowed(PUBLIC_HEADERS)
      return configResponse(env, PUBLIC_HEADERS)
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json(
        { error: 'Not found' },
        { status: 404, headers: { ...PUBLIC_HEADERS, 'Cache-Control': 'no-store' } },
      )
    }

    const res = await env.ASSETS.fetch(request)
    const headers = new Headers(res.headers)
    for (const [name, value] of Object.entries(PUBLIC_HEADERS)) headers.set(name, value)
    const type = (headers.get('Content-Type') || '').toLowerCase()
    if (type.includes('text/html')) {
      headers.set('Content-Security-Policy', PAGE_CSP)
      headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
    }
    return new Response(res.body, { status: res.status, headers })
  }
}

/** Private preview handler: Sign in with Freebuff is required for everything. */
export function createSiteHandler(auth) {
  return auth.wrap(async (request, env) => {
    const url = new URL(request.url)
    const user = await auth.getUser(request)

    if (!user) {
      if (request.method === 'GET' && !url.pathname.startsWith('/api/')) {
        return new Response(loginPage(localReturnPath(url)), {
          status: 401,
          headers: {
            ...PRIVATE_HEADERS,
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Security-Policy': LOGIN_CSP,
          },
        })
      }
      return Response.json({ error: 'Sign in required' }, { status: 401, headers: { ...PRIVATE_HEADERS } })
    }

    if (url.pathname === CONFIG_PATH) {
      if (!isConfigRead(request, url)) return methodNotAllowed(PRIVATE_HEADERS)
      return configResponse(env, PRIVATE_HEADERS)
    }

    if (url.pathname === '/api/me') {
      if (request.method !== 'GET') {
        return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...PRIVATE_HEADERS, Allow: 'GET' } })
      }
      return Response.json({ user }, { headers: { ...PRIVATE_HEADERS } })
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: 'Not found' }, { status: 404, headers: { ...PRIVATE_HEADERS } })
    }

    const res = await env.ASSETS.fetch(request)
    const headers = new Headers(res.headers)
    for (const [name, value] of Object.entries(PRIVATE_HEADERS)) headers.set(name, value)
    const type = (headers.get('Content-Type') || '').toLowerCase()
    if (type.includes('text/html')) headers.set('Content-Security-Policy', PAGE_CSP)
    return new Response(res.body, { status: res.status, headers })
  })
}
