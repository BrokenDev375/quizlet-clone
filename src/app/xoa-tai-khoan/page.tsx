import type { Metadata } from 'next'
import { connection } from 'next/server'
import Link from 'next/link'
import {
  AlertTriangle,
  HardDrive,
  LifeBuoy,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { BRAND } from '@/lib/brand'
import { AccountDeletionForm } from '@/components/AccountDeletionForm'

export const metadata: Metadata = {
  title: 'Hướng dẫn xóa dữ liệu và tài khoản',
  description: `Cách tự xóa học phần, dọn bộ nhớ ngoại tuyến trên Android và gửi yêu cầu xóa vĩnh viễn tài khoản ${BRAND.name}.`,
  openGraph: {
    title: `Hướng dẫn xóa dữ liệu và tài khoản | ${BRAND.name}`,
    description: `Cách tự xóa học phần, dọn bộ nhớ ngoại tuyến trên Android và gửi yêu cầu xóa vĩnh viễn tài khoản ${BRAND.name}.`,
    url: '/xoa-tai-khoan',
  },
}

export default async function DeleteAccountPage() {
  await connection()
  const acceptingRequests = process.env.ZHENDA_DELETION_REQUESTS_ENABLED === 'true'
  return (
    <div className="download-page info-page">
      <div className="wrap download-stack">
        <section className="page-intro download-hero" aria-labelledby="delete-heading">
          <div className="download-hero-copy">
            <span className="download-pill">
              <Trash2 size={16} aria-hidden />
              Quyền kiểm soát dữ liệu
            </span>
            <h1 id="delete-heading">Hướng dẫn xóa dữ liệu và tài khoản</h1>
            <p>
              Bạn có thể tự xóa ngay từng học phần, thư mục hoặc dữ liệu ngoại tuyến bất cứ lúc nào. {acceptingRequests
                ? 'Để xóa toàn bộ tài khoản, hãy xem phạm vi dữ liệu và gửi yêu cầu riêng bên dưới.'
                : 'Zhenda hiện chưa tiếp nhận yêu cầu xóa toàn bộ tài khoản qua website.'}
            </p>
            <div className="download-actions">
              <a
                href="#gui-yeu-cau"
                className="z-button primary download-cta"
              >
                <Trash2 size={18} aria-hidden />
                <span>{acceptingRequests ? 'Gửi yêu cầu riêng trong Zhenda' : 'Xem tình trạng tiếp nhận'}</span>
              </a>
              <Link href="/quyen-rieng-tu" className="z-button outline">
                <ShieldCheck size={18} aria-hidden />
                <span>Chính sách quyền riêng tư</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="download-section" aria-labelledby="self-delete-heading">
          <div className="section-heading">
            <h2 id="self-delete-heading">1. Dữ liệu bạn có thể tự xóa ngay</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <Trash2 size={18} aria-hidden />
                <span>Trên web và Android</span>
              </div>
              <h3>Xóa học phần và thư mục</h3>
              <ol className="download-steps">
                <li>
                  <strong>Xóa học phần:</strong> Mở học phần của bạn, chọn biểu tượng xóa và xác nhận. Toàn bộ thẻ và tiến độ chế độ Học gắn với học phần đó sẽ bị xóa khỏi máy chủ.
                </li>
                <li>
                  <strong>Xóa thư mục:</strong> Mở thư mục trong mục <strong>Thư viện</strong> và chọn xóa thư mục (các học phần bên trong vẫn được giữ lại cho tới khi bạn tự xóa từng học phần).
                </li>
              </ol>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <HardDrive size={18} aria-hidden />
                <span>Trên điện thoại Android</span>
              </div>
              <h3>Xóa dữ liệu ngoại tuyến và tệp chuyển</h3>
              <ol className="download-steps">
                <li>
                  Vào <strong>Cá nhân → Bộ nhớ ngoại tuyến</strong> (hoặc <strong>Thư viện → Đã tải</strong>) để xóa bản tải và bộ nhớ đệm của tài khoản trên máy.
                </li>
                <li>
                  Chọn <strong>Đăng xuất</strong> tại mục <strong>Cá nhân</strong> để xóa phiên đăng nhập. Bản tải của tài khoản có thể vẫn được giữ trên máy. Để dọn bản tải, dùng <strong>Bộ nhớ ngoại tuyến</strong>; gỡ cài đặt sẽ xóa dữ liệu riêng của ứng dụng trong hồ sơ Android tương ứng.
                </li>
                <li>
                  Nếu trước đây bạn từng xuất tệp chuyển dữ liệu <code>.zhenda</code>, hãy tự xóa tệp đó trong thư mục <strong>Tải xuống (Downloads)</strong> của điện thoại.
                </li>
              </ol>
            </article>
          </div>
        </section>

        <section className="download-section" aria-labelledby="full-delete-heading">
          <div className="section-heading">
            <h2 id="full-delete-heading">2. Quy trình yêu cầu xóa toàn bộ tài khoản</h2>
          </div>

          {acceptingRequests ? <>
          <div className="download-card">
            <div className="guide-badge warn">
              <AlertTriangle size={18} aria-hidden />
              <span>Lưu ý an toàn khi gửi yêu cầu</span>
            </div>
            <h3>Các bước thực hiện</h3>
            <p className="download-muted">
              Bạn gửi yêu cầu sau khi đăng nhập đúng tài khoản. Người vận hành tiếp nhận trong hệ thống quản trị và thực hiện xác minh trước khi xóa. Hãy quay lại biểu mẫu để kiểm tra phản hồi.
            </p>
            <ol className="download-steps">
              <li>
                Đăng nhập trên website, đọc phạm vi dữ liệu ở trang này rồi mở biểu mẫu <strong>Gửi yêu cầu riêng trong Zhenda</strong>.
              </li>
              <li>
                Đánh dấu xác nhận rồi gửi. Hệ thống lấy tài khoản từ phiên đăng nhập. Không cần đăng thông tin tài khoản lên GitHub và không gửi mật khẩu hay mã OTP cho người xử lý.
              </li>
              <li>
                Quay lại trang này để xem phản hồi và hướng dẫn xác minh. Khi được yêu cầu, hãy đọc kỹ phạm vi dữ liệu rồi xác nhận nếu bạn vẫn muốn xóa.
              </li>
              <li>
                Bạn có thể rút yêu cầu trước khi người vận hành xử lý. Gửi yêu cầu hoặc xác nhận chưa xóa dữ liệu ngay.
              </li>
            </ol>
          </div>
          <AccountDeletionForm />
          </> : (
            <section id="gui-yeu-cau" className="download-card">
              <h3>Biểu mẫu xóa tài khoản đang tạm đóng</h3>
              <p>Vui lòng quay lại trang này sau. Đừng đăng thông tin cá nhân, mật khẩu hoặc mã xác minh lên GitHub. Xóa dữ liệu ngoại tuyến hoặc gỡ ứng dụng vẫn giữ tài khoản trên máy chủ.</p>
            </section>
          )}
        </section>

        <section className="download-section" aria-labelledby="scope-table-heading">
          <div className="section-heading">
            <h2 id="scope-table-heading">3. Phạm vi dữ liệu bị xóa và dữ liệu trên thiết bị</h2>
          </div>

          <div className="download-card">
            <div className="policy-table-wrap">
              <table className="policy-table">
                <thead>
                  <tr>
                    <th scope="col">Loại dữ liệu</th>
                    <th scope="col">Xử lý khi xóa tài khoản</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Tài khoản đăng nhập &amp; hồ sơ (Supabase Auth, bảng hồ sơ)</td>
                    <td>Xử lý sau khi xác minh quyền sở hữu và xác nhận yêu cầu. Khi tài khoản đã bị xóa, bạn không thể đăng nhập lại bằng tài khoản đó.</td>
                  </tr>
                  <tr>
                    <td>Học phần riêng tư &amp; công khai, thẻ từ vựng, thư mục</td>
                    <td>Xóa vĩnh viễn toàn bộ học phần, thẻ, thư mục và liên kết thuộc tài khoản khỏi cơ sở dữ liệu máy chủ.</td>
                  </tr>
                  <tr>
                    <td>Tiến độ chế độ Học (Learn) và vị trí phiên học</td>
                    <td>Xóa vĩnh viễn cùng tài khoản và học phần liên quan trên máy chủ.</td>
                  </tr>
                  <tr>
                    <td>Bản tải ngoại tuyến trên Android &amp; tệp chuyển <code>.zhenda</code></td>
                    <td>Nằm cục bộ trên thiết bị của bạn; máy chủ không truy cập từ xa. Vui lòng tự đăng xuất, gỡ ứng dụng và xóa tệp <code>.zhenda</code> trong thư mục Tải xuống nếu có.</td>
                  </tr>
                  <tr>
                    <td>Nhật ký vận hành kỹ thuật (Vercel/Supabase logs)</td>
                    <td>Thời gian lưu và việc xóa phụ thuộc cấu hình vận hành, bản sao lưu và chính sách của nhà cung cấp. Xóa tài khoản không đồng nghĩa với xóa ngay toàn bộ nhật ký hoặc bản sao lưu.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="support-links-row">
              <Link href="/ho-tro" className="z-button outline">
                <LifeBuoy size={18} aria-hidden />
                <span>Về trang hỗ trợ</span>
              </Link>
              <Link href="/quyen-rieng-tu" className="z-button outline">
                <ShieldCheck size={18} aria-hidden />
                <span>Chính sách quyền riêng tư</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
