// Disposable local database only. Auth/PostgREST transport is simulated, SQL/RLS are real.
import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import { readFile, access, rm } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { createRequire } from 'node:module'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import next from 'next'

const require = createRequire(import.meta.url)
const { Pool } = require(process.env.ZHENDA_TEST_PG_MODULE || 'pg')
if (!process.env.ZHENDA_TEST_PG_PASSWORD || !process.env.ZHENDA_TEST_PG_PORT) throw Error('Provide local disposable PostgreSQL credentials')
const options = { host: '127.0.0.1', port: Number(process.env.ZHENDA_TEST_PG_PORT), user: 'zhenda_qa', password: process.env.ZHENDA_TEST_PG_PASSWORD }
const name = 'deletion_test_' + randomUUID().replaceAll('-', '')
const cluster = new Pool({ ...options, database: 'postgres' })
const db = new Pool({ ...options, database: name })
const a = randomUUID(), b = randomUUID(), setA = randomUUID(), setB = randomUUID()
let app, server, transport, base, created = false, databaseUnavailable = false
const authA = { Authorization: 'Bearer fake-account-a' }
const authB = { Authorization: 'Bearer fake-account-b' }
const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve('http://127.0.0.1:' + server.address().port)))
async function role(user, sql, args = []) {
  const c = await db.connect()
  try {
    await c.query('begin')
    await c.query('set local role authenticated')
    await c.query("select set_config('request.jwt.claim.sub',$1,true)", [user])
    const response = await c.query(sql, args)
    await c.query('commit')
    return response.rows
  } catch (e) { await c.query('rollback'); throw e }
  finally { c.release() }
}
before(async () => {
  if(process.env.ZHENDA_DELETION_UI_FIXTURE==='true') await rm('../.android-tooling/deletion-ui-finished',{force:true})
  await cluster.query('create database ' + name)
  created = true
  await db.query(`
    do $$ begin
      if not exists(select from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
      if not exists(select from pg_roles where rolname='anon') then create role anon nologin; end if;
      if not exists(select from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
    end $$;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    grant usage on schema auth, public to authenticated, anon, service_role;
  `)
  await db.query(await readFile('supabase/schema.sql', 'utf8'))
  await db.query(await readFile('supabase/account_deletion_requests.sql', 'utf8'))
  await db.query("insert into auth.users(id,email,raw_user_meta_data) values ($1,'fake-a@example.test','{\"username\":\"deletion-qa-a\"}'),($2,'fake-b@example.test','{\"username\":\"deletion-qa-b\"}')", [a,b])
  await db.query('insert into public.sets(id,owner_id,title) values($1,$2,$3),($4,$5,$6)', [setA,a,'Fake deletion set A',setB,b,'Fake deletion set B'])
  transport = createServer(async (req,res) => {
    const send = (payload,status=200) => {res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(payload))}
    const user = req.headers.authorization === authA.Authorization ? a : req.headers.authorization === authB.Authorization ? b : null
    if (req.url === '/auth/v1/user') return user ? send({id:user,role:'authenticated'}) : send({message:'No user'},401)
    if (!user) return send({},401)
    if (databaseUnavailable) return send({message:'Simulated unavailable database',code:'XX000'},503)
    try {
      const url = new URL(req.url,'http://local')
      let rows
      if (['/rest/v1/rpc/request_account_deletion','/rest/v1/rpc/respond_account_deletion'].includes(url.pathname)) {
        assert.equal(req.method,'POST')
        const chunks=[]; for await(const c of req)chunks.push(c)
        const input=JSON.parse(Buffer.concat(chunks).toString() || '{}')
        if(url.pathname.endsWith('/request_account_deletion')){
          assert.deepEqual(input,{})
          rows=await role(user,'select id,status,created_at,updated_at,confirmed_at,user_message from public.request_account_deletion()')
        }else{
          assert.deepEqual(Object.keys(input),['response'])
          rows=await role(user,'select id,status,created_at,updated_at,confirmed_at,user_message from public.respond_account_deletion($1)',[input.response])
        }
      } else if (url.pathname === '/rest/v1/account_deletion_requests') {
        assert.equal(req.method,'GET')
        assert.equal(url.searchParams.get('account_id'),'eq.'+user)
        rows=await role(user,'select id,status,created_at,updated_at,confirmed_at,user_message from public.account_deletion_requests where account_id=$1',[user])
      } else return send({},404)
      if ((req.headers.accept || '').includes('vnd.pgrst.object')) return rows[0] ? send(rows[0]) : send({code:'PGRST116'},406)
      return send(rows)
    } catch (e) { return send({code:e.code || 'XX000'},e.code==='22023'?400:500) }
  })
  process.env.NEXT_PUBLIC_SUPABASE_URL = await listen(transport)
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_fixture'
  process.env.ZHENDA_DELETION_REQUESTS_ENABLED = 'true'
  process.env.NEXT_TELEMETRY_DISABLED = '1'
  app=next({dev:true,webpack:true,hostname:'127.0.0.1',conf:{distDir:'.next/deletion-tests'}})
  await app.prepare()
  const handle=app.getRequestHandler()
  server=createServer((req,res)=>{
    // Opt-in disposable-browser fixture. Never part of the application routes.
    if(process.env.ZHENDA_DELETION_UI_FIXTURE==='true' && req.url==='/__qa-login'){
      const cookie='sb-127-auth-token=base64-'+Buffer.from(JSON.stringify({access_token:'fake-account-b',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:b}})).toString('base64url')
      res.writeHead(302,{'set-cookie':cookie+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=240',location:'/xoa-tai-khoan#gui-yeu-cau'});res.end();return
    }
    return handle(req,res)
  })
  base=await listen(server)
})
after(async () => {
  if(process.env.ZHENDA_DELETION_UI_FIXTURE==='true'){
    console.log('LOCAL_UI_FIXTURE',base+'/__qa-login')
    const end=Date.now()+240000
    while(Date.now()<end){
      try{await access('../.android-tooling/deletion-ui-finished');break}catch{}
      await pause(1000)
    }
    await rm('../.android-tooling/deletion-ui-finished',{force:true})
  }
  server?.closeAllConnections(); if(server)await new Promise(resolve=>server.close(resolve))
  await app?.close()
  transport?.closeAllConnections(); if(transport)await new Promise(resolve=>transport.close(resolve))
  await db.end()
  if(created)await cluster.query('drop database '+name)
  await cluster.end()
})
async function call(method='GET',body,headers=authA,status=200) {
  const r=await fetch(base+'/api/account/deletion-request',{method,headers:{'content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)})
  const data=await r.json()
  assert.equal(r.status,status,JSON.stringify(data))
  assert.match(r.headers.get('cache-control'),/no-store/)
  return data
}
test('unauthenticated requests, stale accounts, invalid confirmation and cross-site cookies are rejected',async()=>{
  await call('GET',undefined,{},401)
  await call('POST',{confirm:true},{Authorization:'Bearer invalid'},401)
  await call('POST',{confirm:true},{...authA,'x-study-user':b},409)
  await call('POST',{confirm:false},authA,400)
  await call('POST',{confirm:true,userId:b},authA,400)
  await call('POST',{confirm:true},{Origin:'https://other.example','Sec-Fetch-Site':'cross-site'},403)
  assert.equal((await db.query('select count(*)::int n from public.account_deletion_requests')).rows[0].n,0)
})
test('verified cookie and Bearer share the same private request and repeated submissions are idempotent',async()=>{
  assert.equal((await call()).request,null)
  const first=(await call('POST',{confirm:true})).request
  const cookie='sb-127-auth-token=base64-'+Buffer.from(JSON.stringify({access_token:'fake-account-a',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:a}})).toString('base64url')
  assert.equal((await call('GET',undefined,{Cookie:cookie})).request.id,first.id)
  const repeat=await Promise.all(Array.from({length:8},()=>call('POST',{confirm:true})))
  assert.ok(repeat.every(r=>r.request.id===first.id))
  assert.equal((await call('GET',undefined,authB)).request,null)
  assert.equal((await db.query('select count(*)::int n from public.account_deletion_requests')).rows[0].n,1)
  assert.equal((await db.query('select count(*)::int n from public.sets')).rows[0].n,2)
  assert.equal((await db.query('select count(*)::int n from auth.users')).rows[0].n,2)
})
test('real RLS prevents account B and anonymous role from reading A, and users cannot mutate operator status',async()=>{
  assert.equal((await role(b,'select * from public.account_deletion_requests')).length,0)
  for(const sql of [
    "update public.account_deletion_requests set status='reviewing'",
    'delete from public.account_deletion_requests',
    "insert into public.account_deletion_requests(account_id) values('"+b+"')",
  ]) await assert.rejects(role(a,sql),e=>e.code==='42501')
  const c=await db.connect()
  try {
    await c.query('begin');await c.query('set local role anon')
    await assert.rejects(c.query('select * from public.request_account_deletion()'),e=>e.code==='42501')
    await c.query('rollback')
  }finally{c.release()}
})
test('feature disabled or database outage returns no false saved confirmation',async()=>{
  process.env.ZHENDA_DELETION_REQUESTS_ENABLED='false'
  try {await call('GET',undefined,authA,503);await call('POST',{confirm:true},authA,503)}
  finally{process.env.ZHENDA_DELETION_REQUESTS_ENABLED='true'}
  databaseUnavailable=true
  try{await call('POST',{confirm:true},authA,503)}finally{databaseUnavailable=false}
})
test('operator feedback is visible only to owner and remains plain text data',async()=>{
  await db.query("update public.account_deletion_requests set status='waiting_confirmation',user_message=$1,updated_at=now() where account_id=$2",['Confirm the request through the verified channel. <script>fixture</script>',a])
  const own=(await call()).request
  assert.equal(own.status,'waiting_confirmation')
  assert.match(own.user_message,/<script>/)
  assert.equal((await call('GET',undefined,authB)).request,null)
})
test('owner can confirm only after operator review or withdraw without deleting study data',async()=>{
  await call('POST',{action:'confirm'},authB,409)
  const confirmed=(await call('POST',{action:'confirm'})).request
  assert.equal(confirmed.status,'confirmed')
  assert.ok(confirmed.confirmed_at)
  const cancelled=(await call('POST',{action:'cancel'})).request
  assert.equal(cancelled.status,'cancelled')
  await call('POST',{action:'confirm'},authA,409)
  assert.equal((await db.query('select count(*)::int n from public.sets')).rows[0].n,2)
  assert.equal((await db.query('select count(*)::int n from auth.users')).rows[0].n,2)
})
test('operator rehearsal on fake account deletes its data while preserving the other account',async()=>{
  const card=randomUUID(), folder=randomUUID()
  await db.query('insert into public.cards(id,set_id,term,definition) values($1,$2,$3,$4)',[card,setA,'fixture','fixture'])
  await db.query('insert into public.study_progress(user_id,card_id) values($1,$2)',[a,card])
  await db.query('insert into public.set_study_sessions(user_id,set_id) values($1,$2)',[a,setA])
  await db.query("insert into public.folders(id,owner_id,name) values($1,$2,'Fake folder')",[folder,a])
  await db.query('insert into public.folder_sets(folder_id,set_id) values($1,$2)',[folder,setA])
  // Re-open the cancelled fixture explicitly, get owner confirmation, then lock and process.
  await db.query("update public.account_deletion_requests set status='waiting_confirmation' where account_id=$1",[a])
  await call('POST',{action:'confirm'})
  const operator=await db.connect()
  try{
    const template=await readFile('supabase/account_deletion_operator.sql','utf8')
    await assert.rejects(operator.query(template),/Set the reviewed request/)
    await operator.query('rollback')
    const {rows}=await operator.query('select id from public.account_deletion_requests where account_id=$1',[a])
    const script=template.replace('target_request uuid := null;', "target_request uuid := '"+rows[0].id+"';")
      .replace('expected_account uuid := null;', "expected_account uuid := '"+a+"';")
    // A private stored object blocks the whole deletion until explicitly reviewed.
    await operator.query('create schema storage; create table storage.objects(owner_id text)')
    await operator.query('insert into storage.objects(owner_id) values($1)',[a])
    await assert.rejects(operator.query(script),/Storage objects need separate review/)
    await operator.query('rollback')
    assert.equal((await operator.query('select count(*)::int n from auth.users where id=$1',[a])).rows[0].n,1)
    await operator.query('delete from storage.objects where owner_id=$1',[a])
    await operator.query(script)
  }catch(e){await operator.query('rollback');throw e}finally{operator.release()}
  const keys={profiles:'id',sets:'owner_id',cards:'set_id',study_progress:'user_id',set_study_sessions:'user_id',folders:'owner_id',folder_sets:'folder_id',account_deletion_requests:'account_id'}
  for(const [table,key] of Object.entries(keys)) {
    const value=table==='cards'?setA:table==='folder_sets'?folder:a
    assert.equal((await db.query('select count(*)::int n from public.'+table+' where '+key+'=$1',[value])).rows[0].n,0)
  }
  assert.equal((await db.query('select count(*)::int n from public.sets where owner_id=$1',[b])).rows[0].n,1)
  assert.equal((await db.query('select count(*)::int n from auth.users where id=$1',[b])).rows[0].n,1)
})
