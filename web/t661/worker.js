// Bingerforge Studio Shop — private preview Worker with Sign in with Freebuff.
// The preview is the only deployed environment. Production stays unpublished
// until Connor says yes.
import { createFreebuffAuth } from '@freebuff/auth'
import { createSiteHandler } from './site.js'

let auth
let app

function setup(env) {
  auth ??= createFreebuffAuth({
    clientId: env.FREEBUFF_CLIENT_ID,
    issuer: env.FREEBUFF_ISSUER,
    baseUrl: env.APP_ORIGIN,
  })
  app ??= createSiteHandler(auth)
  return app
}

export default {
  fetch(request, env) {
    return setup(env)(request, env)
  },
}
