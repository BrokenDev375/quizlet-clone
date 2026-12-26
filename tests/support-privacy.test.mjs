import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import path from 'node:path'
import next from 'next'

const appDir = path.resolve(import.meta.dirname, '..')

let app
let server
let baseUrl

before(async () => {
  process.env.ZHENDA_DELETION_REQUESTS_ENABLED = 'false'
  app = next({ dev: false, dir: appDir })
  const handle = app.getRequestHandler()
  await app.prepare()
  server = http.createServer((req, res) => handle(req, res))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  baseUrl = `http://127.0.0.1:${port}`
})

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
  if (app) await app.close()
})

test('footer on homepage and /tai-ung-dung link to support, privacy, and account deletion pages', async () => {
  for (const route of ['/', '/tai-ung-dung']) {
    const res = await fetch(`${baseUrl}${route}`, { redirect: 'manual' })
    assert.equal(res.status, 200, `${route} should return 200 without redirect`)
    const html = await res.text()
    assert.match(html, /href="\/ho-tro"/, `${route} should link to /ho-tro`)
    assert.match(html, /href="\/quyen-rieng-tu"/, `${route} should link to /quyen-rieng-tu`)
    assert.match(html, /href="\/xoa-tai-khoan"/, `${route} should link to /xoa-tai-khoan`)
  }
})

test('public /ho-tro, /quyen-rieng-tu, and /xoa-tai-khoan pages render for logged-out visitors', async () => {
  const supportRes = await fetch(`${baseUrl}/ho-tro`, { redirect: 'manual' })
  assert.equal(supportRes.status, 200)
  const supportHtml = await supportRes.text()
  assert.match(supportHtml, /Hỗ trợ và báo lỗi/)
  assert.ok(supportHtml.includes('href="https://github.com/BrokenDev375/zhenda-web/issues"'))
  assert.ok(supportHtml.includes('href="https://github.com/BrokenDev375/zhenda-web/issues/new?title='))
  assert.match(supportHtml, /Cập nhật ứng dụng/)
  assert.doesNotMatch(supportHtml, /mailto:/i)

  const privacyRes = await fetch(`${baseUrl}/quyen-rieng-tu`, { redirect: 'manual' })
  assert.equal(privacyRes.status, 200)
  const privacyHtml = await privacyRes.text()
  assert.match(privacyHtml, /Chính sách quyền riêng tư/)
  assert.match(privacyHtml, /Supabase/)
  assert.match(privacyHtml, /Google Gemini/)
  assert.match(privacyHtml, /AES-GCM/)
  assert.match(privacyHtml, /không lưu bản ghi âm/i)
  assert.doesNotMatch(privacyHtml, /mailto:/i)

  const deleteRes = await fetch(`${baseUrl}/xoa-tai-khoan`, { redirect: 'manual' })
  assert.equal(deleteRes.status, 200)
  const deleteHtml = await deleteRes.text()
  assert.match(deleteHtml, /Hướng dẫn xóa dữ liệu và tài khoản/)
  assert.match(deleteHtml, /id="gui-yeu-cau"/)
  assert.match(deleteHtml, /Biểu mẫu xóa tài khoản đang tạm đóng/)
  assert.doesNotMatch(deleteHtml, /Gửi yêu cầu riêng trong Zhenda/)
  assert.doesNotMatch(deleteHtml, /issues\/new/)
  assert.match(deleteHtml, /Bộ nhớ ngoại tuyến/)
  assert.doesNotMatch(deleteHtml, /7 ngày làm việc/)
  assert.match(deleteHtml, /Bản tải của tài khoản có thể vẫn được giữ trên máy/)
  assert.match(privacyHtml, /tạo câu ví dụ AI trong Luyện nói/)
  assert.doesNotMatch(deleteHtml, /mailto:/i)
})

test('only the enabled channel offers the private form', async () => {
  process.env.ZHENDA_DELETION_REQUESTS_ENABLED = 'true'
  try {
    const res = await fetch(baseUrl + '/xoa-tai-khoan')
    const html = await res.text()
    assert.equal(res.status, 200)
    assert.match(html, /Gửi yêu cầu riêng cho tài khoản của bạn/)
    assert.doesNotMatch(html, /Biểu mẫu xóa tài khoản đang tạm đóng/)
  } finally {
    process.env.ZHENDA_DELETION_REQUESTS_ENABLED = 'false'
  }
})
