import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const sessionPath = '/api/session'
export const memberAssetsPath = '/member-assets/'
export const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
}

const cookieName = '__Host-ui-snippets'
const sessionSeconds = 8 * 60 * 60
const fixedId = 'fyp'
const fixedPassword = '123456789aA!'

function isCredentialField(value) {
  return typeof value === 'string' && value.length >= 1 && value.length <= 64
}

function fieldDigest(value) {
  return createHash('sha256').update(value, 'utf16le').digest()
}

export function libraryCredentials(id = fixedId, password = fixedPassword) {
  if (!isCredentialField(id) || !isCredentialField(password)) return null

  const idDigest = fieldDigest(id)
  const passwordDigest = fieldDigest(password)
  const signingKey = createHmac('sha256', 'ui-snippets session signing key v3:')
    .update(idDigest)
    .update(passwordDigest)
    .digest()
  return { idDigest, passwordDigest, signingKey }
}

export const fixedCredentials = libraryCredentials()

function signature(signingKey, expiry) {
  return createHmac('sha256', signingKey)
    .update(`ui-snippets session v1:${expiry}`)
    .digest()
}

function getExpiry(request, credentials) {
  if (!credentials) return null

  const cookie = request.headers.get('cookie')?.split(';')
    .map(item => item.trim())
    .find(item => item.startsWith(`${cookieName}=`))
  const match = cookie?.slice(cookieName.length + 1).match(/^(\d{1,15})\.([a-f0-9]{64})$/)
  if (!match || Number(match[1]) <= Date.now()) return null

  return timingSafeEqual(signature(credentials.signingKey, match[1]), Buffer.from(match[2], 'hex'))
    ? Number(match[1])
    : null
}

function sessionCookie(value, maxAge) {
  return `${cookieName}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`
}

function json(body, status, headers = {}) {
  return Response.json(body, { status, headers: { ...privateHeaders, ...headers } })
}

async function readCredentials(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return null

  const reader = request.body?.getReader()
  if (!reader) return null

  let text = ''
  let bytes = 0
  const decoder = new TextDecoder()
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 512) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    const body = JSON.parse(text + decoder.decode())
    if (!isCredentialField(body?.id) || !isCredentialField(body?.password)) return null
    return { id: body.id, password: body.password }
  } catch {
    return null
  }
}

export function authorizeMemberAsset(request, credentials = fixedCredentials) {
  return getExpiry(request, credentials) ? null : json({ error: 'Sign in required.' }, 401)
}

export async function handleSession(request, credentials = fixedCredentials) {
  if (request.method === 'GET') return json({ expiresAt: getExpiry(request, credentials) }, 200)

  if (request.method !== 'POST' && request.method !== 'DELETE') {
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST, DELETE' })
  }
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return json({ error: 'Request must come from this site.' }, 403)
  }

  if (request.method === 'DELETE') {
    return new Response(null, {
      status: 204,
      headers: { ...privateHeaders, 'Set-Cookie': sessionCookie('', 0) },
    })
  }

  if (!credentials) return json({ error: 'Sign-in is unavailable.' }, 503)

  const submitted = await readCredentials(request)
  if (!submitted) {
    return json({ error: 'The ID or password is incorrect.' }, 401)
  }
  const idMatches = timingSafeEqual(fieldDigest(submitted.id), credentials.idDigest)
  const passwordMatches = timingSafeEqual(fieldDigest(submitted.password), credentials.passwordDigest)
  if (!idMatches || !passwordMatches) {
    return json({ error: 'The ID or password is incorrect.' }, 401)
  }

  const expiresAt = Date.now() + sessionSeconds * 1000
  const token = `${expiresAt}.${signature(credentials.signingKey, expiresAt).toString('hex')}`
  return json({ expiresAt }, 200, { 'Set-Cookie': sessionCookie(token, sessionSeconds) })
}
