import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { signInWithGoogle } from '../src/lib/supabase/client.ts'

afterEach(() => mock.restoreAll())

const callback = 'https://quizlet-clone-beta.vercel.app/auth/callback'

test('disabled Google provider gives a usable error without navigating away from the email form', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ external: { google: false, email: true } }))
  const oauth = mock.fn()
  await assert.rejects(signInWithGoogle({ auth: { signInWithOAuth: oauth } }, callback), /Google chưa được bật/)
  assert.equal(oauth.mock.callCount(), 0)
})

test('enabled Google provider uses the requested callback and a bounded public settings request', async () => {
  const settings = mock.method(globalThis, 'fetch', async () => Response.json({ external: { google: true } }))
  const oauth = mock.fn(async () => ({ error: null }))
  await signInWithGoogle({ auth: { signInWithOAuth: oauth } }, callback)
  assert.match(settings.mock.calls[0].arguments[0], /\/auth\/v1\/settings$/)
  assert.equal(settings.mock.calls[0].arguments[1].cache, 'no-store')
  assert.ok(settings.mock.calls[0].arguments[1].signal instanceof AbortSignal)
  assert.deepEqual(oauth.mock.calls[0].arguments[0], { provider: 'google', options: { redirectTo: callback } })
})

test('unavailable settings and OAuth errors are returned to the form instead of bypassing the check', async () => {
  const settings = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  const oauth = mock.fn(async () => ({ error: new Error('OAuth unavailable') }))
  await assert.rejects(signInWithGoogle({ auth: { signInWithOAuth: oauth } }, callback), /dùng email và mật khẩu/)
  assert.equal(oauth.mock.callCount(), 0)
  settings.mock.mockImplementation(async () => Response.json({ external: { google: true } }))
  await assert.rejects(signInWithGoogle({ auth: { signInWithOAuth: oauth } }, callback), /OAuth unavailable/)
})

test('network failure or timeout leaves navigation to the form error handler', async () => {
  mock.method(globalThis, 'fetch', async () => { throw new DOMException('Timed out', 'TimeoutError') })
  const oauth = mock.fn()
  await assert.rejects(signInWithGoogle({ auth: { signInWithOAuth: oauth } }, callback), { name: 'TimeoutError' })
  assert.equal(oauth.mock.callCount(), 0)
})
