import assert from 'node:assert/strict'
import { test } from 'node:test'
import libraryProxy from '../server/libraryProxy.js'
import { isCustomizeRoute } from '../src/data/libraryAccess.js'

const origin = 'https://library.example'
const validId = 'fyp'
const validPassword = '123456789aA!'

function request(path, options) {
  return libraryProxy(new Request(origin + path, options))
}

function signIn(id, password, requestOrigin = origin) {
  return request('/api/session', {
    method: 'POST',
    headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, password }),
  })
}

test('guests cannot fetch Customize bundles', async () => {
  const session = await request('/api/session')
  assert.deepEqual(await session.json(), { expiresAt: null })

  const asset = await request('/member-assets/customize.js')
  assert.equal(asset.status, 401)
  assert.match(asset.headers.get('cache-control'), /no-store/)
})

test('customize component detail routes require a Customize session', () => {
  for (const id of [
    'interpreter-schedule',
    'appointment-calendar',
    'schedule-kpi-cards',
    'mini-calendar',
    'schedule-filter-panel',
    'workspace-app-shell',
    'interpreter-evaluation',
    'interpreter-feedback',
    'interpreter-management',
    'interpreter-report',
  ]) {
    assert.equal(isCustomizeRoute({
      name: 'component',
      params: { id },
    }), true)
  }
})

test('rejects incorrect credentials, oversized input and cross-origin sign-in', async () => {
  const wrongId = await signIn('other', validPassword)
  assert.equal(wrongId.status, 401)
  assert.equal(wrongId.headers.has('set-cookie'), false)

  const wrongPassword = await signIn(validId, 'wrong-password')
  assert.equal(wrongPassword.status, 401)
  assert.equal(wrongPassword.headers.has('set-cookie'), false)

  assert.equal((await signIn('FYP', validPassword)).status, 401)
  assert.equal((await signIn(validId, validPassword.toLowerCase())).status, 401)
  assert.equal((await signIn(validId, 'x'.repeat(256))).status, 401)
  assert.equal((await signIn(validId, validPassword, 'https://other.example')).status, 403)
})

test('only a valid signed session can access assets', async () => {
  const login = await signIn(validId, validPassword)
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie')
  assert.match(cookie, /^__Host-ui-snippets=/)
  assert.match(cookie, /Path=\/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict/)
  const headers = { Cookie: cookie.split(';')[0] }
  const session = await request('/api/session', { headers })
  assert.ok((await session.json()).expiresAt > Date.now())
  const asset = await request('/member-assets/customize.js', { headers })
  assert.equal(asset.status, 200)
  assert.match(asset.headers.get('cache-control'), /no-store/)

  const modified = headers.Cookie.slice(0, -1) + (headers.Cookie.endsWith('0') ? '1' : '0')
  const tampered = await request('/member-assets/customize.js', { headers: { Cookie: modified } })
  assert.equal(tampered.status, 401)
})

test('expires signed sessions at their recorded expiry', async t => {
  const login = await signIn(validId, validPassword)
  const { expiresAt } = await login.json()
  const headers = { Cookie: login.headers.get('set-cookie').split(';')[0] }

  t.mock.method(Date, 'now', () => expiresAt)
  const asset = await request('/member-assets/customize.js', { headers })
  assert.equal(asset.status, 401)
})

test('sign-out clears the session cookie and requires a same-origin request', async () => {
  const invalid = await request('/api/session', { method: 'DELETE', headers: { Origin: 'https://other.example' } })
  assert.equal(invalid.status, 403)
  const signOut = await request('/api/session', { method: 'DELETE', headers: { Origin: origin } })
  assert.equal(signOut.status, 204)
  assert.match(signOut.headers.get('set-cookie'), /^__Host-ui-snippets=; Path=\/; Max-Age=0/)
})
