import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import next from 'next'

const EXPECTED_SHA256 = '5a3b356233c89af23cb0c67d9bf899854c5ac0f6c07cb5ce30278c3f1fa1c2bb'
const EXPECTED_SIZE = 3047921
const EXPECTED_APK_URL = 'https://zhenda-app.vercel.app/android/releases/0.19.0/Zhenda-0.19.0.apk'

let app
let server
let base
let tempDir

before(async () => {
  tempDir = await mkdtemp(path.join(tmpdir(), 'zhenda-download-test-'))
  app = next({ dev: false, dir: process.cwd() })
  await app.prepare()
  const handle = app.getRequestHandler()
  server = createServer((req, res) => handle(req, res))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  base = `http://127.0.0.1:${address.port}`
})

after(async () => {
  delete process.env.ZHENDA_ANDROID_RELEASE_FILE
  if (server) await new Promise((resolve) => server.close(resolve))
  if (app) await app.close()
  if (tempDir) await rm(tempDir, { recursive: true, force: true })
})

test('public release.json matches bundled APK file size and SHA-256', async () => {
  const releaseRaw = await readFile(path.join(process.cwd(), 'public', 'android', 'updates', 'release.json'), 'utf8')
  const meta = JSON.parse(releaseRaw)
  assert.equal(meta.available, true)
  assert.equal(meta.channel, 'release')
  assert.equal(meta.versionName, '0.19.0')
  assert.equal(meta.versionCode, 26)
  assert.equal(meta.minSdk, 26)
  assert.equal(meta.sizeBytes, EXPECTED_SIZE)
  assert.equal(meta.sha256, EXPECTED_SHA256)
  assert.equal(meta.apkUrl, EXPECTED_APK_URL)

  const apkBuffer = await readFile(path.join(process.cwd(), 'public', 'android', 'releases', '0.19.0', 'Zhenda-0.19.0.apk'))
  assert.equal(apkBuffer.byteLength, EXPECTED_SIZE)
  const actualHash = createHash('sha256').update(apkBuffer).digest('hex')
  assert.equal(actualHash, EXPECTED_SHA256)
})

test('homepage exposes public link to /tai-ung-dung without requiring login', async () => {
  const res = await fetch(`${base}/`, { redirect: 'manual' })
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.match(html, /href="\/tai-ung-dung"/)
  assert.match(html, /Tải ứng dụng/)
})

test('/tai-ung-dung renders release 0.19.0 details for logged-out visitors', async () => {
  delete process.env.ZHENDA_ANDROID_RELEASE_FILE
  const res = await fetch(`${base}/tai-ung-dung`, { redirect: 'manual' })
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.match(html, /0\.19\.0/)
  assert.match(html, /26/)
  assert.match(html, /Android 8\.0/)
  assert.match(html, /3\.047\.921 byte/)
  assert.match(html, new RegExp(EXPECTED_SHA256))
  assert.match(html, /https:\/\/zhenda-app\.vercel\.app\/android\/releases\/0\.19\.0\/Zhenda-0\.19\.0\.apk/)
  assert.match(html, /Cá nhân → Cập nhật ứng dụng/)
  assert.match(html, /Chuyển dữ liệu sang bản mới/)
})

test('desktop prioritizes web, Android prioritizes APK, and both collapse optional details', async () => {
  for (const [agent, android] of [['Windows NT 10.0; Win64; x64', false], ['Linux; Android 14', true]]) {
    const res = await fetch(base + '/tai-ung-dung', { headers: { 'User-Agent': 'Mozilla/5.0 (' + agent + ')' } })
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.doesNotMatch(html, /PowerShell|Get-FileHash|Windows/)
    const actions = html.match(/<div class="download-actions">([\s\S]*?)<\/div>/)?.[1]
    assert.ok(actions)
    assert.match(actions, /href="\/explore"/)
    assert.match(actions, /Tải cho Android \(APK\)/)
    assert.match(actions, /Học ngay trên web/)
    assert.equal(actions.indexOf('Tải cho Android') < actions.indexOf('Học ngay trên web'), android)
    assert.match(actions.split('</a>')[0], /class="z-button primary download-cta"/)
    if (!android) assert.match(html, /trình duyệt mà không cần cài đặt/)
    const details = html.match(/<details class="download-technical">[\s\S]*?<\/details>/)?.[0]
    assert.ok(details?.includes('<summary>Thông tin kỹ thuật</summary>'))
    assert.ok(details.includes(EXPECTED_SHA256))
    assert.ok(details.includes('Sao chép SHA-256'))
  }
})

test('local APK download endpoint serves exact bytes and SHA-256 without login redirect', async () => {
  const res = await fetch(`${base}/android/releases/0.19.0/Zhenda-0.19.0.apk`, { redirect: 'manual' })
  assert.equal(res.status, 200)
  const buf = Buffer.from(await res.arrayBuffer())
  assert.equal(buf.byteLength, EXPECTED_SIZE)
  const hash = createHash('sha256').update(buf).digest('hex')
  assert.equal(hash, EXPECTED_SHA256)
})

test('/tai-ung-dung hides download CTA when channel has available=false', async () => {
  const disabledFile = path.join(tempDir, 'disabled.json')
  await writeFile(
    disabledFile,
    JSON.stringify({ schemaVersion: 1, channel: 'release', available: false }),
    'utf8',
  )
  process.env.ZHENDA_ANDROID_RELEASE_FILE = disabledFile

  const res = await fetch(`${base}/tai-ung-dung`, { redirect: 'manual' })
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.match(html, /Bản tải Android hiện đang tạm đóng/)
  assert.match(html, /Khám phá học phần trên web/)
  assert.doesNotMatch(html, /download="Zhenda-/)
})

test('/tai-ung-dung hides download CTA when metadata is invalid or missing', async () => {
  const invalidFile = path.join(tempDir, 'invalid.json')
  await writeFile(
    invalidFile,
    JSON.stringify({
      schemaVersion: 1,
      channel: 'release',
      available: true,
      applicationId: 'com.yuban.selflingo',
      versionCode: 26,
      versionName: '0.19.0',
      minSdk: 26,
      apkUrl: 'http://insecure.example/Zhenda.apk',
      sha256: 'not-a-valid-sha',
      sizeBytes: 100,
    }),
    'utf8',
  )
  process.env.ZHENDA_ANDROID_RELEASE_FILE = invalidFile

  const invalidRes = await fetch(`${base}/tai-ung-dung`, { redirect: 'manual' })
  assert.equal(invalidRes.status, 200)
  const invalidHtml = await invalidRes.text()
  assert.match(invalidHtml, /Bản tải Android hiện đang tạm đóng/)
  assert.doesNotMatch(invalidHtml, /insecure\.example/)

  process.env.ZHENDA_ANDROID_RELEASE_FILE = path.join(tempDir, 'does-not-exist.json')
  const missingRes = await fetch(`${base}/tai-ung-dung`, { redirect: 'manual' })
  assert.equal(missingRes.status, 200)
  const missingHtml = await missingRes.text()
  assert.match(missingHtml, /Bản tải Android hiện đang tạm đóng/)
})

test('/tai-ung-dung rejects individual metadata fields incompatible with the Android updater', async () => {
  const valid = JSON.parse(await readFile('public/android/updates/release.json', 'utf8'))
  const file = path.join(tempDir, 'incompatible.json')
  const cases = [
    { applicationId: 'com.example.otherapp' },
    { minSdk: 25 },
    { minSupportedVersion: valid.versionCode + 1 },
    { versionCode: Number.MAX_SAFE_INTEGER + 1 },
    { sizeBytes: 200 * 1024 * 1024 + 1 },
    { versionName: 'v'.repeat(81) },
    { notes: 123 },
    { notes: 'x'.repeat(8001) },
    { apkUrl: 'https://user:password@example.com/Zhenda.apk' },
    { apkUrl: valid.apkUrl + '#fragment' },
  ]
  try {
    for (const invalid of cases) {
      await writeFile(file, JSON.stringify({ ...valid, ...invalid }))
      process.env.ZHENDA_ANDROID_RELEASE_FILE = file
      const response = await fetch(`${base}/tai-ung-dung`)
      assert.equal(response.status, 200)
      const html = await response.text()
      assert.match(html, /Bản tải Android hiện đang tạm đóng/, JSON.stringify(invalid))
      assert.doesNotMatch(html, /download="Zhenda-/)
    }
  } finally {
    delete process.env.ZHENDA_ANDROID_RELEASE_FILE
  }
})
