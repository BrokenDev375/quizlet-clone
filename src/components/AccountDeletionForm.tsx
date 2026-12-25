'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getViewer, request, RequestError } from '@/lib/api'

type DeletionRequest = {
  id: string
  status: 'requested' | 'reviewing' | 'waiting_confirmation' | 'confirmed' | 'cancelled' | 'declined'
  created_at: string
  updated_at: string
  user_message: string
}
const labels: Record<DeletionRequest['status'], string> = {
  requested: 'Đã tiếp nhận',
  reviewing: 'Đang xác minh',
  waiting_confirmation: 'Cần xác nhận thêm',
  confirmed: 'Đã xác nhận tiếp tục xử lý',
  cancelled: 'Đã rút yêu cầu',
  declined: 'Chưa thể xử lý',
}

export function AccountDeletionForm() {
  const [viewer, setViewer] = useState<string | null>(null)
  const [entry, setEntry] = useState<DeletionRequest | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(true)
  const [guest, setGuest] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setBusy(true)
      setError('')
      setReady(false)
      try {
        const current = await getViewer()
        if (controller.signal.aborted) return
        setGuest(!current)
        setViewer(current?.id ?? null)
        if (!current) return
        const result = await request<{ request: DeletionRequest | null }>(
          'account/deletion-request', 'GET', undefined, current.id, controller.signal,
        )
        if (!controller.signal.aborted) { setEntry(result.request); setReady(true) }
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Chưa thể tải trạng thái.')
      } finally {
        if (!controller.signal.aborted) setBusy(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [])

  async function refresh() {
    // Re-load the page to verify the active account and discard stale account state.
    window.location.reload()
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!viewer || !confirmed || busy || !ready) return
    setBusy(true)
    setError('')
    try {
      const result = await request<{ request: DeletionRequest }>(
        'account/deletion-request', 'POST', { confirm: true }, viewer,
      )
      setEntry(result.request)
      setConfirmed(false)
    } catch (err) {
      if (err instanceof RequestError && (err.status === 401 || err.status === 409)) setReady(false)
      setError(err instanceof Error ? err.message : 'Chưa thể gửi yêu cầu.')
    } finally { setBusy(false) }
  }
  async function respond(action: 'confirm' | 'cancel') {
    if (!viewer || busy || !ready) return
    setBusy(true)
    setError('')
    try {
      const result = await request<{ request: DeletionRequest }>(
        'account/deletion-request', 'POST', { action }, viewer,
      )
      setEntry(result.request)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa thể cập nhật yêu cầu.')
      setReady(false)
    } finally { setBusy(false) }
  }
  return (
    <section id="gui-yeu-cau" className="download-card" aria-labelledby="request-heading" aria-busy={busy}>
      <h2 id="request-heading" className="info-card-title">Gửi yêu cầu riêng cho tài khoản của bạn</h2>
      <p>Yêu cầu được lưu riêng trong Zhenda. Người vận hành sẽ xác minh và thông báo tại đây trước khi xử lý. Gửi biểu mẫu chưa xóa tài khoản hay dữ liệu học.</p>
      {busy && <p role="status">Đang kiểm tra…</p>}
      {guest && (
        <div>
          <p>Đăng nhập đúng tài khoản Zhenda cần xử lý, sau đó quay lại trang này. Phiên đăng nhập trong ứng dụng Android không tự chuyển sang trình duyệt.</p>
          <Link className="z-button primary" href="/login">Đăng nhập để tiếp tục</Link>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {entry ? (
        <div role="status" aria-live="polite">
          <p><strong>{labels[entry.status] ?? 'Đã tiếp nhận'}</strong></p>
          <p>Mã yêu cầu <code>{entry.id}</code></p>
          <p>Gửi ngày {new Date(entry.created_at).toLocaleDateString('vi-VN')}</p>
          {entry.user_message && <p className="deletion-response">{entry.user_message}</p>}
          <p>Bạn có thể quay lại trang này sau khi đăng nhập để xem phản hồi.</p>
          {entry.status === 'waiting_confirmation' && <button className="z-button primary" type="button" disabled={busy || !ready} onClick={() => respond('confirm')}>Tôi xác nhận tiếp tục xử lý xóa tài khoản</button>}
          {!['cancelled', 'declined'].includes(entry.status) && <button className="z-button outline" type="button" disabled={busy || !ready} onClick={() => respond('cancel')}>Rút yêu cầu</button>}
        </div>
      ) : ready && (
        <form onSubmit={submit}>
          <label className="deletion-confirm">
            <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} disabled={busy} />
            <span>Tôi muốn yêu cầu xóa tài khoản đang đăng nhập và dữ liệu liên quan. Tôi hiểu dữ liệu đã xóa có thể không khôi phục được.</span>
          </label>
          <button className="z-button primary" type="submit" disabled={!confirmed || busy}>Gửi yêu cầu xóa tài khoản</button>
        </form>
      )}
      {!guest && <button className="z-button outline" type="button" onClick={refresh} disabled={busy}>Kiểm tra lại trạng thái</button>}
    </section>
  )
}
