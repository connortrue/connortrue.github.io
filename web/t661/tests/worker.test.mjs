import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createSiteHandler, loginPage } from '../site.js'
import worker from '../dist/worker.js'

const readAsset = (name) => readFile(new URL(`../assets/${name}`, import.meta.url), 'utf8')
const [indexHtml, css] = await Promise.all([readAsset('index.html'), readAsset('styles.css')])

const ORIGIN = 'https://bingerforge-studio-shop-private-test-preview.freebuff.site'
const SIGNED_IN = { sub: 'user-123', name: 'Test User', email: 'test@example.test' }

function makeAssets() {
  const calls = []
  return {
    calls,
    async fetch(request) {
      const url = new URL(request.url)
      calls.push(url.pathname)
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(indexHtml, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
      }
      if (url.pathname === '/styles.css') {
        return new Response(css, { status: 200, headers: { 'Content-Type': 'text/css; charset=utf-8' } })
      }
      return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    },
  }
}

function fakeAuth(user) {
  return {
    wrap(handler) {
      return handler
    },
    async getUser() {
      return user
    },
  }
}

test('signed out: the studio page returns a 401 sign-in page and never touches assets', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(null))
  const res = await handler(new Request(`${ORIGIN}/`), { ASSETS })
  assert.equal(res.status, 401)
  assert.match(res.headers.get('content-type'), /text\/html/)
  assert.equal(res.headers.get('cache-control'), 'private, no-store')
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
  assert.match(res.headers.get('content-security-policy'), /default-src 'none'/)
  const body = await res.text()
  assert.match(body, /Sign in with Freebuff/)
  assert.match(body, /href="\/auth\/freebuff\/signin\?returnTo=%2F"/)
  assert.match(body, /noindex, nofollow, noarchive/)
  assert.doesNotMatch(body, /minifig-idler|flikk-chess|Shed Dog Duke|Series 1: Small Town Grit/)
  assert.deepEqual(ASSETS.calls, [])
})

test('signed out: every asset path and the robots file are gated too', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(null))
  for (const path of ['/styles.css', '/app.js', '/config.js', '/shop.js', '/robots.txt', '/index.html', '/missing-page']) {
    const res = await handler(new Request(`${ORIGIN}${path}`), { ASSETS })
    assert.equal(res.status, 401, path)
    assert.doesNotMatch(await res.text(), /<title>Bingerforge — small-town games|Disallow: \//, path)
  }
  assert.deepEqual(ASSETS.calls, [])
})

test('signed out: API routes return 401 JSON with private headers', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(null))
  for (const method of ['GET', 'POST']) {
    const res = await handler(new Request(`${ORIGIN}/api/me`, { method }), { ASSETS })
    assert.equal(res.status, 401, method)
    assert.match(res.headers.get('content-type'), /application\/json/)
    assert.equal(res.headers.get('cache-control'), 'private, no-store')
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
    assert.deepEqual(await res.json(), { error: 'Sign in required' })
  }
  assert.deepEqual(ASSETS.calls, [])
})

test('sign-in return path stays on this site', () => {
  assert.match(loginPage('/shop?x=1'), /returnTo=%2Fshop%3Fx%3D1/)
  assert.doesNotMatch(loginPage('//evil.example/shop'), /evil\.example/)
  assert.match(loginPage('//evil.example/shop'), /returnTo=%2F"/)
})

test('signed in: pages and assets are served with private preview headers', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(SIGNED_IN))
  const page = await handler(new Request(`${ORIGIN}/`), { ASSETS })
  assert.equal(page.status, 200)
  assert.equal(page.headers.get('cache-control'), 'private, no-store')
  assert.equal(page.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
  const csp = page.headers.get('content-security-policy') || ''
  assert.match(csp, /default-src 'none'/)
  assert.match(csp, /script-src 'self'/)
  assert.match(csp, /style-src 'self'/)
  assert.doesNotMatch(csp, /unsafe-inline/)
  assert.match(await page.text(), /<h1 id="hero-title">/)

  const style = await handler(new Request(`${ORIGIN}/styles.css`), { ASSETS })
  assert.equal(style.status, 200)
  assert.match(style.headers.get('content-type'), /text\/css/)
  assert.equal(style.headers.get('cache-control'), 'private, no-store')
  assert.equal(style.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
  assert.equal(style.headers.get('content-security-policy'), null)
  assert.deepEqual(ASSETS.calls, ['/', '/styles.css'])
})

test('signed in: API returns the user, refuses writes and keeps private headers', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(SIGNED_IN))

  const me = await handler(new Request(`${ORIGIN}/api/me`), { ASSETS })
  assert.equal(me.status, 200)
  assert.equal(me.headers.get('cache-control'), 'private, no-store')
  assert.equal(me.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
  assert.deepEqual(await me.json(), { user: SIGNED_IN })

  const write = await handler(new Request(`${ORIGIN}/api/me`, { method: 'POST', body: '{}' }), { ASSETS })
  assert.equal(write.status, 405)
  assert.equal(write.headers.get('allow'), 'GET')

  const missingApi = await handler(new Request(`${ORIGIN}/api/nope`), { ASSETS })
  assert.equal(missingApi.status, 404)
  assert.deepEqual(await missingApi.json(), { error: 'Not found' })
  assert.deepEqual(ASSETS.calls, [])
})

test('signed in: a missing asset is a 404 that still carries private headers', async () => {
  const ASSETS = makeAssets()
  const handler = createSiteHandler(fakeAuth(SIGNED_IN))
  const res = await handler(new Request(`${ORIGIN}/missing-page`), { ASSETS })
  assert.equal(res.status, 404)
  assert.equal(res.headers.get('cache-control'), 'private, no-store')
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive')
  assert.deepEqual(ASSETS.calls, ['/missing-page'])
})

test('the bundled Worker with real @freebuff/auth returns 401 for a signed-out visitor', async () => {
  const env = {
    FREEBUFF_CLIENT_ID: 'test_client_id',
    FREEBUFF_ISSUER: 'https://freebuff.com/oidc',
    APP_ORIGIN: 'https://bingerforge-worker-test.freebuff.site',
    ASSETS: makeAssets(),
  }
  const res = await worker.fetch(new Request(`${env.APP_ORIGIN}/`), env)
  assert.equal(res.status, 401)
  const body = await res.text()
  assert.match(body, /Sign in with Freebuff/)
  assert.match(body, /href="\/auth\/freebuff\/signin\?returnTo=%2F"/)
  assert.equal(res.headers.get('cache-control'), 'private, no-store')
})
