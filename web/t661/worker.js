// Bingerforge Studio hub — Worker entry.
//
// Production has no Freebuff auth env vars, so it serves the public hub to
// every visitor. A preview environment that has the auth env vars set keeps
// the Sign in with Freebuff gate.
import { createFreebuffAuth } from '@freebuff/auth'
import { createSiteHandler, createPublicHandler } from './site.js'

let auth
let privateApp
let publicApp

function isPrivatePreview(env) {
  return Boolean(env.FREEBUFF_CLIENT_ID && env.FREEBUFF_ISSUER && env.APP_ORIGIN)
}

export default {
  fetch(request, env) {
    if (isPrivatePreview(env)) {
      auth ??= createFreebuffAuth({
        clientId: env.FREEBUFF_CLIENT_ID,
        issuer: env.FREEBUFF_ISSUER,
        baseUrl: env.APP_ORIGIN,
      })
      privateApp ??= createSiteHandler(auth)
      return privateApp(request, env)
    }
    publicApp ??= createPublicHandler()
    return publicApp(request, env)
  },
}
