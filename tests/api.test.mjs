import assert from 'node:assert/strict'
import { createServer, get } from 'node:http'
import { after, before, test } from 'node:test'
import next from 'next'

const owner = '14ed201d-c89d-42cf-923e-53088554aa23'
const setId = '899b3e8f-ded6-4b19-af39-9ac04d189b65'
const cardId = 'b334246d-4cc4-42ff-9795-665fe92a3edd'
const otherId = '72fc6a9e-d0e2-43ea-b9a4-812ff557a557'
const token = 'mock-user-token'
const auth = { Authorization: 'Bearer ' + token }
const session = { access_token: token, refresh_token: 'fake', expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: owner } }
const cookie = 'sb-127-auth-token=base64-' + Buffer.from(JSON.stringify(session)).toString('base64url')
const version = '2026-01-01T00:00:00.000Z'
const cards = [
  { id: cardId, set_id: setId, term: 'apple', definition: 'quả táo' },
  { id: otherId, set_id: setId, term: 'tea', definition: 'trà' },
]
const calls = []
let failCards = false
let app, server, base

const stub = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const raw = []
  for await (const chunk of req) raw.push(chunk)
  const payload = raw.length ? JSON.parse(Buffer.concat(raw)) : undefined
  const send = (data, status = 200) => {
    res.writeHead(status, { 'content-type': 'application/json' })
    res.end(JSON.stringify(data))
  }
  const bearer = req.headers.authorization
  if (url.pathname === '/auth/v1/token' || url.pathname === '/auth/v1/signup') {
    if (payload.refresh_token === 'expired') {
      return send({ code: 'refresh_token_not_found', message: 'Invalid refresh token' }, 400)
    }
    if (payload.password === 'wrong') return send({ message: 'Invalid login credentials' }, 400)
    if (payload.email === 'confirm@example.com') return send(session.user)
    return send({ ...session, expires_in: 3600, token_type: 'bearer' })
  }
  if (url.pathname === '/auth/v1/user') {
    if (bearer !== auth.Authorization) return send({ message: 'Invalid token' }, 401)
    return send({ id: owner, role: 'authenticated' })
  }
  const resource = url.pathname.split('/').pop()
  calls.push({ resource, bearer, payload, method: req.method, query: url.searchParams })
  if (resource === 'sets') {
    const set = { id: setId, owner_id: owner, title: 'Demo', updated_at: version }
    if (url.searchParams.get('id') === 'eq.' + otherId) return send([])
    if (req.method === 'POST' || req.headers.accept === 'application/vnd.pgrst.object+json') return send(set)
    return send([{ ...set, cards: [{ count: 2 }] }])
  }
  if (resource === 'cards') {
    if (req.method === 'POST' && failCards) return send({ code: 'XX000', message: 'private details' }, 400)
    if (url.searchParams.has('id')) return send([{ id: cardId }])
    return send(cards)
  }
  if (resource === 'folders' && req.method === 'POST') return send({ id: otherId, ...payload })
  return send([])
})

function listen(service) {
  return new Promise(resolve => service.listen(0, '127.0.0.1', () => {
    resolve('http://127.0.0.1:' + service.address().port)
  }))
}

before(async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = await listen(stub)
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_fake'
  process.env.GEMINI_API_KEY = ''
  process.env.NEXT_TELEMETRY_DISABLED = '1'
  app = next({ dev: true, hostname: '127.0.0.1', webpack: true, conf: { distDir: '.next/api-tests' } })
  await app.prepare()
  server = createServer(app.getRequestHandler())
  base = await listen(server)
})

after(async () => {
  server?.close()
  stub.close()
  await app?.close()
})

async function call(path, method = 'GET', data, headers = auth, status = 200) {
  const response = await fetch(base + '/api/' + path, {
    method, headers: { 'content-type': 'application/json', ...headers },
    body: data && JSON.stringify(data),
  })
  const text = await response.text()
  assert.equal(response.status, status, path + ' ' + text.slice(0, 180))
  assert.match(response.headers.get('cache-control'), /no-store/)
  return JSON.parse(text)
}

test('legacy web links keep their path and query without redirecting Android or auth callbacks', async () => {
  const legacy = path => new Promise((resolve, reject) => {
    get(base + path, { headers: { host: 'quizlet-clone-beta.vercel.app' } }, response => {
      response.resume()
      resolve(response)
    }).on('error', reject)
  })

  const page = await legacy('/explore?q=hello%20world&sort=new')
  assert.equal(page.statusCode, 308)
  const target = new URL(page.headers.location)
  assert.equal(target.origin, 'https://zhenda-app.vercel.app')
  assert.equal(target.pathname, '/explore')
  assert.deepEqual([...target.searchParams], [['q', 'hello world'], ['sort', 'new']])
  assert.equal((await legacy('/api/sets?scope=public')).statusCode, 200)
  assert.equal((await legacy('/api/sets')).statusCode, 401)
  const callback = await legacy('/auth/callback')
  assert.equal(callback.statusCode, 307)
  assert.equal(new URL(callback.headers.location, base).pathname, '/login')
})

function page(path, sessionCookie, method = 'GET') {
  return fetch(base + path, {
    method, redirect: 'manual', headers: sessionCookie ? { cookie: sessionCookie } : {},
  })
}

function expiredCookie(refreshToken) {
  const expired = { ...session, expires_at: Math.floor(Date.now() / 1000) - 60, refresh_token: refreshToken }
  return 'sb-127-auth-token=base64-' + Buffer.from(JSON.stringify(expired)).toString('base64url')
}

test('signed-in visitors skip both auth pages and reach the dashboard without auth query parameters', async () => {
  for (const path of ['/login', '/signup', '/login?error=oauth_error&next=/signup']) {
    const response = await page(path, cookie)
    assert.equal(response.status, 307)
    const target = new URL(response.headers.get('location'), base)
    assert.equal(target.pathname, '/dashboard')
    assert.equal(target.search, '')
    assert.match(response.headers.get('cache-control'), /no-store/)
  }
  assert.equal((await page('/login', cookie, 'HEAD')).status, 307)
  assert.equal((await page('/dashboard', cookie)).status, 200)
})

test('guests and expired sessions can open auth forms but must sign in for protected pages', async () => {
  for (const sessionCookie of [undefined, expiredCookie('expired')]) {
    for (const path of ['/login', '/signup']) {
      assert.equal((await page(path, sessionCookie)).status, 200)
    }
    for (const path of ['/dashboard', '/sets/new']) {
      const response = await page(path, sessionCookie)
      assert.equal(response.status, 307)
      assert.equal(new URL(response.headers.get('location'), base).pathname, '/login')
    }
  }
})

test('a renewed Supabase session reaches the browser with the redirect', async () => {
  const response = await page('/login', expiredCookie('renewable'))
  assert.equal(response.status, 307)
  assert.equal(new URL(response.headers.get('location'), base).pathname, '/dashboard')
  const renewed = response.headers.getSetCookie().find(value => value.startsWith('sb-127-auth-token=base64-'))
  assert.ok(renewed)
  assert.equal((await page('/dashboard', renewed.split(';')[0])).status, 200)
})

test('guest can read public sets, private operations and AI require authentication', async () => {
  const { sets } = await call('sets?scope=public', 'GET', null, {})
  assert.equal(sets[0].card_count, 2)
  assert.equal(calls.at(-1).query.get('is_public'), 'eq.true')
  await call('sets', 'GET', null, {}, 401)
  await call('ai/grammar', 'POST', { cards }, {}, 401)
  await call('sets/' + otherId, 'GET', null, {}, 404)
})

test('cookie and Bearer scope database reads to the same verified identity', async () => {
  for (const headers of [{ cookie }, auth]) {
    await call('sets', 'GET', null, headers)
    assert.equal(calls.at(-1).query.get('owner_id'), 'eq.' + owner)
    assert.equal(calls.at(-1).bearer, auth.Authorization)
  }
  await call('sets', 'GET', null, { cookie, Authorization: 'Bearer invalid' }, 401)
  await call('sets', 'POST', {}, { cookie, Origin: 'https://example.org' }, 403)
  await call('sets', 'GET', null, { ...auth, 'x-study-user': otherId }, 409)
})

test('edits preserve card IDs and failed writes do not remove original cards', async () => {
  const path = 'sets/' + setId
  const input = { cards, version, title: 'Changed', is_public: true, owner_id: otherId }
  await call(path, 'PATCH', input)
  assert.equal(calls.at(-1).payload.is_public, true)
  assert.equal(calls.at(-3).payload.is_public, undefined)
  assert.deepEqual(calls.at(-2).payload.map(row => row.id), [cardId, otherId])
  assert.equal(calls.at(-1).query.get('owner_id'), 'eq.' + owner)
  assert.equal(calls.at(-1).payload.owner_id, undefined)
  await call(path, 'PATCH', { cards: [cards[0], cards[0]] }, auth, 400)
  failCards = true
  const start = calls.length
  try {
    const error = await call(path, 'PATCH', { is_public: true, cards: [cards[0], { term: 'new', definition: 'mới' }] }, auth, 500)
    assert.doesNotMatch(error.error, /private details/)
    assert.ok(!calls.slice(start).some(c => c.method === 'DELETE' || c.payload?.is_public))
  } finally { failCards = false }
})

test('folder and progress writes ignore supplied ownership, reject mismatched cards', async () => {
  await call('folders', 'POST', { name: ' Test ', owner_id: otherId })
  assert.equal(calls.at(-1).payload.owner_id, owner)
  const item = { card_id: cardId, user_id: otherId, status: 'learning', correct_count: 1, incorrect_count: 0 }
  await call('progress/sync', 'POST', { setId, progress: [item] })
  assert.equal(calls.at(-1).payload[0].user_id, owner)
  await call('progress/sync', 'POST', { setId, progress: [item, item] }, auth, 400)
  await call('progress/' + setId + '/session', 'PUT', { last_mode: 'learn', last_card_index: 3 })
  assert.equal(calls.at(-1).payload.user_id, owner)
})

test('test generation, answer normalization and progress transitions agree', async () => {
  const { questions } = await call('study/generate', 'POST', {
    setId, mode: 'test', enabledTypes: ['written'], questionCount: 20,
  })
  assert.equal(questions.length, 2)
  const previous = { cardId, level: 'learning', testedTypes: [], correctStreak: 1, incorrectCount: 0 }
  const result = await call('study/submit', 'POST', { setId, answers: [
    { cardId, type: 'written', answer: 'Apple!', previous },
    { cardId: otherId, type: 'true_false', tfDisplayDef: 'trà', answer: 'false' },
  ] })
  assert.equal(result.score, 50)
  assert.equal(result.results[0].progress.level, 'mastered')
  await call('study/generate', 'POST', { mode: 'bad' }, auth, 400)
})

test('creation keeps a new set private until all cards are saved and cleans up after failure', async () => {
  const input = { title: 'Test', is_public: true, cards: cards.map(({ term, definition }) => ({ term, definition })) }
  await call('sets', 'POST', input, { cookie, Origin: base })
  assert.equal(calls.at(-3).payload.is_public, false)
  assert.equal(calls.at(-2).payload.length, 2)
  assert.equal(calls.at(-1).payload.is_public, true)
  failCards = true
  try {
    await call('sets', 'POST', input, auth, 500)
    assert.equal(calls.at(-1).resource, 'sets')
    assert.equal(calls.at(-1).method, 'DELETE')
    assert.equal(calls.at(-1).query.get('owner_id'), 'eq.' + owner)
  } finally { failCards = false }
})

test('a missing cookie never authenticates the viewer and a wrong password sets no cookie', async () => {
  assert.deepEqual(await call('auth/me', 'GET', null, {}), { user: null })
  const response = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'learner@example.com', password: 'wrong' }),
  })
  assert.equal(response.status, 400)
  assert.deepEqual(response.headers.getSetCookie(), [])
  assert.match((await response.json()).error, /Email hoặc mật khẩu không chính xác/)
})

test('server login and signup cookies open the library on the configured Supabase project', async () => {
  for (const mode of ['login', 'signup']) {
    const response = await fetch(base + '/api/auth/' + mode, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'learner@example.com', password: 'test-password' }),
    })
    assert.equal(response.status, 200)
    const cookie = response.headers.getSetCookie().map(item => item.split(';')[0]).join('; ')
    assert.ok(cookie)
    assert.deepEqual(await call('auth/me', 'GET', null, { cookie }), { user: { id: owner } })
    await call('sets', 'GET', null, { cookie })
    assert.equal(calls.at(-1).query.get('owner_id'), 'eq.' + owner)
  }
  const pending = await call('auth/signup', 'POST', { email: 'confirm@example.com', password: 'test-password' }, {})
  assert.equal(pending.session, null)
})
