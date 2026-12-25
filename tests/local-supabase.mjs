// Opt-in integration test. Use only the dedicated local Supabase CLI project zhenda103.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import next from 'next'
import { createClient } from '@supabase/supabase-js'

const require = createRequire(import.meta.url)
const { Client } = require(process.env.ZHENDA_TEST_PG_MODULE || 'pg')
const { QA_API_URL: url, QA_ANON_KEY: key, QA_SERVICE_ROLE_KEY: service, QA_DB_URL } = process.env
assert.equal(url, 'http://127.0.0.1:56321')
const connection = new URL(QA_DB_URL)
assert.equal(connection.host, '127.0.0.1:56322')
assert.ok(key && service)
const db = new Client({ host: '127.0.0.1', port: 56322, user: 'postgres',
  password: decodeURIComponent(connection.password), database: 'postgres' })
const read = path => readFile(path, 'utf8')
const client = secret => createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } })
const admin = client(service).auth.admin
const created = []
async function user() {
  const credentials = { email: 'qa-' + randomUUID() + '@example.com', password: randomUUID() + 'Aa1!' }
  const { data, error } = await admin.createUser({ ...credentials, email_confirm: true })
  assert.ifError(error)
  created.push(data.user.id)
  const api = client(key)
  const login = await api.auth.signInWithPassword(credentials)
  assert.ifError(login.error)
  return { credentials, api, id: data.user.id, headers: { Authorization: 'Bearer ' + login.data.session.access_token } }
}
const ai = process.argv.includes('--ai')
const nativeFetch = globalThis.fetch
let app, server, browser, base, calls = 0
const deletion = '/api/account/deletion-request'
async function call(path, headers, input, status = 200, method = input ? 'POST' : 'GET') {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(input) })
  assert.equal(r.status, status, method + ' ' + path + ' HTTP ' + r.status)
  return r.json()
}
async function mobile(a, b) {
  const { chromium } = require(process.env.ZHENDA_WEB_TEST)
  browser = await chromium.launch({ executablePath: process.env.ZHENDA_BROWSER, headless: true })
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.name))
  page.setDefaultTimeout(25000)
  await page.route('**/*', route => ['127.0.0.1','localhost'].includes(new URL(route.request().url()).hostname)
    ? route.continue() : route.abort())
  const open = () => page.goto(base + '/xoa-tai-khoan#gui-yeu-cau')
  const form = page.locator('#gui-yeu-cau')
  const button = name => form.getByRole('button', {name})
  const check = async () => {
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('#gui-yeu-cau button')].every(b => b.scrollWidth <= b.clientWidth + 1)))
  }
  await open()
  await form.getByText('Đăng nhập để tiếp tục').waitFor()
  await check()
  const login = await page.request.post(base + '/api/auth/login', { data: a.credentials })
  assert.equal(login.status(), 200)
  await page.reload()
  const send = button('Gửi yêu cầu xóa tài khoản')
  await send.waitFor()
  assert.ok(await send.isDisabled())
  await form.getByRole('checkbox').check()
  await send.click()
  await form.getByText('Đã tiếp nhận').waitFor()
  await check()
  const entry = (await call(deletion, a.headers)).request
  assert.equal((await call(deletion, a.headers, {confirm:true})).request.id, entry.id)
  assert.equal((await call(deletion, b.headers)).request, null)
  const other = await b.api.from('account_deletion_requests').select('id')
  assert.ifError(other.error)
  assert.equal(other.data.length, 0)
  assert.equal((await b.api.from('account_deletion_requests').update({status:'confirmed'}).eq('id',entry.id)).error?.code,'42501')
  await call(deletion, b.headers, {action:'confirm'}, 409)
  await db.query("update public.account_deletion_requests set status='waiting_confirmation',user_message=$1 where account_id=$2", ['Xác nhận lại yêu cầu. ' + 'x'.repeat(240), a.id])
  await page.evaluate(() => localStorage.setItem('zhenda-theme','dark'))
  await page.reload()
  await form.getByText('Cần xác nhận thêm').waitFor()
  assert.ok(await page.locator('html.dark').count())
  await check()
  await button('Tôi xác nhận').click()
  await form.getByText('Đã xác nhận tiếp tục xử lý').waitFor()
  await button('Rút yêu cầu').click()
  await form.getByText('Đã rút yêu cầu').waitFor()
  await check()
  assert.deepEqual(errors, [])
  console.log('PASS 360px light/dark, login, owner-only feedback, confirmation, withdrawal')
  await db.query("update public.account_deletion_requests set status='waiting_confirmation',confirmed_at=null where account_id=$1", [a.id])
  await call(deletion, a.headers, {action:'confirm'})
  const sql = (await read('supabase/account_deletion_operator.sql'))
    .replace('target_request uuid := null', "target_request uuid := '" + entry.id + "'")
    .replace('expected_account uuid := null', "expected_account uuid := '" + a.id + "'")
  await db.query(sql)
  await call(deletion, a.headers, undefined, 401)
  assert.equal((await call(deletion, b.headers)).request, null)
  assert.equal((await db.query('select count(*) from public.sets where owner_id=$1', [a.id])).rows[0].count,'0')
  console.log('PASS Auth deletion on disposable A, stale Bearer rejected, B intact')
}
async function sync(a,b,setId,cardId,cookie) {
  const prefix = '/api/ai/v1/'
  const body = { setId, mode:'reading', cardIds:[cardId] }
  const preview = await call(prefix+'exercises/preview',cookie,body)
  const request = {...body,sourceVersion:preview.sourceVersion,operationId:randomUUID()}
  const exercise = await call(prefix+'exercises',cookie,request,201)
  assert.equal((await call(prefix+'exercises',a.headers,request)).exerciseId,exercise.exerciseId)
  assert.equal(calls,1)
  const start = prefix+'exercises/'+exercise.exerciseId+'/attempts'
  const open = headers => call(start,headers,{action:'open',operationId:randomUUID()})
  const first = await open(a.headers)
  assert.equal((await open(cookie)).attemptId,first.attemptId)
  const path = prefix+'attempts/'+first.attemptId
  await call(path,b.headers,undefined,404)
  const patch = value => ({operationId:randomUUID(),baseVersion:0,changes:[{questionId:'q1',baseAnswerVersion:0,value}]})
  await call(path,a.headers,patch('A'),200,'PATCH')
  const conflict = await call(path,cookie,patch('B'),409,'PATCH')
  assert.equal(conflict.code,'ANSWER_CONFLICT')
  assert.equal((await call(path,cookie)).answers[0].value,'A')
  await call(path+'/submit',cookie,{operationId:randomUUID(),baseVersion:1})
  await call(prefix+'exercises',a.headers,{...request,operationId:randomUUID()},429)
  assert.equal(calls,1)
  console.log('PASS AI cookie/Bearer, replay, conflict, private history, submit, quota (mock Gemini)')
}
async function run() {
  await db.connect()
  const exists = async name => (await db.query('select to_regclass($1) as tbl',[name])).rows[0].tbl
  if (!await exists('public.profiles')) {
    assert.equal((await db.query('select count(*) from auth.users')).rows[0].count,'0')
    await db.query(await read('supabase/schema.sql'))
    await db.query('create table public.zhenda103_disposable_fixture(id int)')
  }
  assert.ok(await exists('public.zhenda103_disposable_fixture'), 'Refusing non-fixture DB')
  const migration = ai ? 'ai_sync_migration' : 'account_deletion_requests'
  if (!await exists(ai?'public.ai_exercises':'public.account_deletion_requests')) {
    await db.query(await read('supabase/'+migration+'.sql'))
    await db.query("notify pgrst,'reload schema'")
  }
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL:url,NEXT_PUBLIC_SUPABASE_ANON_KEY:key,
    ZHENDA_DELETION_REQUESTS_ENABLED:'true',NEXT_TELEMETRY_DISABLED:'1',AI_SYNC_ENABLED:String(ai),
    SUPABASE_SERVICE_ROLE_KEY:ai?service:'', GEMINI_API_KEY:'fixture', AI_USER_LIMIT_24H:'1',AI_TOTAL_LIMIT_24H:'5' })
  globalThis.fetch = async (input,init) => {
    const host = new URL(input.url ?? String(input)).hostname
    if (host==='127.0.0.1' || host==='localhost') return nativeFetch(input,init)
    assert.ok(ai && host==='generativelanguage.googleapis.com')
    calls++
    const output = {title:'Chào hỏi',content:'你好',translation:'Xin chào',questions:[{question:'Nghĩa là gì?',options:['Xin chào','Cảm ơn'],correctIndex:0}]}
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}],usageMetadata:{totalTokenCount:200}})
  }
  const a = await user(), b = await user()
  const setId = randomUUID(), cardId = randomUUID()
  await db.query("insert into public.sets(id,owner_id,title,is_public) values($1,$2,'HSK 1',false)",[setId,a.id])
  await db.query("insert into public.cards(id,set_id,term,definition) values($1,$2,'你好','Xin chào')",[cardId,setId])
  app = next({dir:process.cwd(),dev:true,webpack:true,hostname:'127.0.0.1',conf:{distDir:'.next/local-supabase'}})
  await app.prepare()
  server = createServer(app.getRequestHandler())
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  base = 'http://127.0.0.1:'+server.address().port
  if (!ai) return mobile(a,b)
  const login = await fetch(base+'/api/auth/login',{ method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a.credentials) })
  assert.equal(login.status,200)
  const Cookie = login.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ')
  await sync(a,b,setId,cardId,{Cookie})
}
async function cleanup() {
  await browser?.close()
  server?.closeAllConnections()
  server?.close()
  await app?.close()
  globalThis.fetch = nativeFetch
  for (const id of created) {
    const {error} = await admin.deleteUser(id)
    if(error && error.status!==404) throw Error('Fixture cleanup failed')
  }
  await db.end()
}
run().finally(cleanup).then(() => process.exit(0), error => {
  console.error(error.message)
  process.exit(1)
})
