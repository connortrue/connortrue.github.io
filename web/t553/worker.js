// T-553 Bingerforge dev blog: private preview site with Sign in with Freebuff.
// Every page (index and each post) needs a signed-in Freebuff user.
// Production is never published from this worker; it is preview-only until
// Connor says yes (rule 24.50).
import { createFreebuffAuth } from '@freebuff/auth'

let auth
let app

function loginPage(path) {
  const back = encodeURIComponent(path)
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bingerforge Dev Blog — private preview</title>
<style>body{margin:0;font-family:system-ui;background:#0b1020;color:#eef;display:flex;align-items:center;justify-content:center;min-height:100vh}
.card{background:rgba(10,15,35,.86);border:1px solid #345;border-radius:16px;padding:28px;max-width:520px;margin:20px}
a.btn{display:inline-block;background:#7fffd4;color:#06231c;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px;margin-top:12px}
p{color:#bcd;line-height:1.5}</style></head><body>
<div class="card"><h1>Bingerforge Dev Blog</h1>
<p>This is a private preview. Sign in with Freebuff to open the blog index and the weekly posts.</p>
<a class="btn" href="/auth/freebuff/signin?returnTo=${back}">Sign in with Freebuff</a></div></body></html>`
}

function setup(env) {
  auth ??= createFreebuffAuth({
    clientId: env.FREEBUFF_CLIENT_ID,
    issuer: env.FREEBUFF_ISSUER,
    baseUrl: env.APP_ORIGIN,
  })
  const signedIn = auth
  app ??= signedIn.wrap(async (request, env) => {
    const url = new URL(request.url)
    const user = await signedIn.getUser(request)
    if (!user) {
      if (request.method === 'GET' && !url.pathname.startsWith('/api/')) {
        return new Response(loginPage(url.pathname + url.search), {
          status: 401,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
        })
      }
      return Response.json({ error: 'Sign in required' }, { status: 401, headers: { 'Cache-Control': 'private, no-store' } })
    }
    if (url.pathname === '/api/me') {
      return Response.json({ user }, { headers: { 'Cache-Control': 'private, no-store' } })
    }
    const res = await env.ASSETS.fetch(request)
    const headers = new Headers(res.headers)
    headers.set('Cache-Control', 'private, no-store')
    return new Response(res.body, { status: res.status, headers })
  })
  return app
}

export default {
  fetch(request, env) {
    return setup(env)(request, env)
  },
}
