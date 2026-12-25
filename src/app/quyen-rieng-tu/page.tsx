import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Database,
  ExternalLink,
  HardDrive,
  LifeBuoy,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { BRAND } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Chính sách quyền riêng tư',
  description: `Cách ${BRAND.name} thu thập, lưu trữ, bảo vệ dữ liệu học tập và xử lý các dịch vụ bên thứ ba trên website và ứng dụng Android.`,
  openGraph: {
    title: `Chính sách quyền riêng tư | ${BRAND.name}`,
    description: `Cách ${BRAND.name} thu thập, lưu trữ, bảo vệ dữ liệu học tập và xử lý các dịch vụ bên thứ ba trên website và ứng dụng Android.`,
    url: '/quyen-rieng-tu',
  },
}

export default function PrivacyPage() {
  return (
    <div className="download-page info-page">
      <div className="wrap download-stack">
        <section className="page-intro download-hero" aria-labelledby="privacy-heading">
          <div className="download-hero-copy">
            <span className="download-pill">
              <ShieldCheck size={16} aria-hidden />
              Cập nhật ngày 25/12/2026
            </span>
            <h1 id="privacy-heading">Chính sách quyền riêng tư và xử lý dữ liệu</h1>
            <p>
              Tài liệu này mô tả chính xác dữ liệu mà website và ứng dụng Android {BRAND.name} xử lý theo các tính năng hiện có, nơi lưu trữ và cách bạn kiểm soát hoặc xóa dữ liệu của mình.
            </p>
            <div className="download-actions">
              <Link href="/xoa-tai-khoan" className="z-button primary">
                <Trash2 size={18} aria-hidden />
                <span>Xem hướng dẫn xóa dữ liệu &amp; tài khoản</span>
              </Link>
              <Link href="/ho-tro" className="z-button outline">
                <LifeBuoy size={18} aria-hidden />
                <span>Liên hệ hỗ trợ</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="download-section" aria-labelledby="data-collected-heading">
          <div className="section-heading">
            <h2 id="data-collected-heading">1. Dữ liệu chúng tôi lưu trữ</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <Lock size={18} aria-hidden />
                <span>Tài khoản &amp; Xác thực</span>
              </div>
              <h3>Thông tin đăng nhập dùng chung</h3>
              <ul className="download-list">
                <li>
                  Khi bạn đăng ký hoặc đăng nhập, {BRAND.name} lưu <strong>email</strong>, <strong>tên người dùng (username)</strong>, tên hiển thị và ảnh đại diện (nếu có) trên hệ thống Supabase Auth và cơ sở dữ liệu PostgreSQL.
                </li>
                <li>
                  <strong>Website:</strong> Duy trì phiên đăng nhập bằng cookie thông qua máy chủ Next.js của {BRAND.name}.
                </li>
                <li>
                  <strong>Android:</strong> Mã hóa token phiên bằng thuật toán <strong>AES-GCM</strong> với khóa trong Android Keystore và tắt sao lưu tự động ứng dụng (<code>allowBackup=false</code>).
                </li>
              </ul>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <Database size={18} aria-hidden />
                <span>Nội dung học tập</span>
              </div>
              <h3>Học phần, thư mục và tiến độ</h3>
              <ul className="download-list">
                <li>
                  Lưu học phần (tên, mô tả, chế độ công khai/riêng tư), thẻ từ vựng (thuật ngữ, định nghĩa, phiên âm, câu ví dụ, liên kết ảnh nếu bạn thêm), thư mục, tiến độ chế độ Học (Learn) và vị trí đang học.
                </li>
                <li>
                  <strong>Học phần Riêng tư:</strong> Chỉ tài khoản chủ sở hữu xem và chỉnh sửa được; khách và tài khoản khác không thể truy cập.
                </li>
                <li>
                  <strong>Học phần Công khai &amp; Hồ sơ công khai:</strong> Hiển thị cho cộng đồng trong mục Khám phá và trang hồ sơ theo tên người dùng.
                </li>
              </ul>
            </article>
          </div>
        </section>

        <section className="download-section" aria-labelledby="device-data-heading">
          <div className="section-heading">
            <h2 id="device-data-heading">2. Dữ liệu lưu trực tiếp trên thiết bị Android</h2>
          </div>

          <div className="download-card">
            <div className="guide-badge">
              <HardDrive size={18} aria-hidden />
              <span>Bộ nhớ cục bộ theo tài khoản</span>
            </div>
            <h3>Bản tải ngoại tuyến, tùy chọn và tệp chuyển dữ liệu</h3>
            <ul className="download-list">
              <li>
                <strong>Học ngoại tuyến (Room):</strong> Các học phần bạn chủ động bấm <strong>Tải về</strong>, tiến độ Learn và hàng đợi chờ đồng bộ được lưu cục bộ và tách biệt theo từng tài khoản. Khi đổi tài khoản, dữ liệu của tài khoản khác không bị trộn lẫn.
              </li>
              <li>
                <strong>Tùy chọn giao diện (DataStore):</strong> Chế độ sáng/tối/theo hệ thống và thứ tự sắp xếp Thư viện được lưu trên máy.
              </li>
              <li>
                <strong>Tệp chuyển dữ liệu (<code>.zhenda</code>):</strong> Khi bạn xuất dữ liệu ở <strong>Cá nhân → Chuyển dữ liệu sang bản mới</strong>, tệp được mã hóa <strong>AES-256-GCM</strong> (khóa dẫn xuất PBKDF2-HMAC-SHA256 600.000 vòng) bằng mật khẩu do bạn đặt. {BRAND.name} không lưu mật khẩu tệp và không đưa mật khẩu hay token đăng nhập vào tệp chuyển.
              </li>
              <li>
                <strong>Đăng xuất:</strong> Xóa phiên cục bộ trên thiết bị (kể cả khi mất mạng). Nếu còn thay đổi chưa đồng bộ, ứng dụng cảnh báo trước khi dọn dữ liệu chờ gửi của tài khoản đó.
              </li>
            </ul>
          </div>
        </section>

        <section className="download-section" aria-labelledby="third-party-heading">
          <div className="section-heading">
            <h2 id="third-party-heading">3. Dịch vụ bên thứ ba khi bạn chủ động sử dụng</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <Sparkles size={18} aria-hidden />
                <span>Bài tập AI (Google Gemini)</span>
              </div>
              <h3>Nội dung gửi khi sử dụng chức năng tạo nội dung AI</h3>
              <p className="download-muted">
                Khi bạn bấm tạo bài trong Bài tập AI (Ngữ pháp, Đọc hiểu, Hội thoại, Dịch Việt → Trung), hoặc tạo câu ví dụ AI trong Luyện nói trên website, máy chủ {BRAND.name} gửi <strong>tên học phần và nội dung nhóm thẻ</strong> tới Google Gemini API. Nội dung gồm thuật ngữ, định nghĩa và có thể gồm phiên âm khi tạo bài dịch. Mã gọi Gemini không đính kèm mật khẩu hay token đăng nhập.
              </p>
              <p className="download-muted">
                Tránh dùng thẻ có thông tin cá nhân hoặc nội dung bí mật để tạo bài, kể cả trong học phần riêng tư. Cách Google xử lý nội dung phụ thuộc vào gói dịch vụ và khu vực. Xem <a href="https://aistudio.google.com/docs/terms">điều khoản Gemini API</a>.
              </p>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <ShieldCheck size={18} aria-hidden />
                <span>Giọng đọc &amp; Micro Android</span>
              </div>
              <h3>Không ghi âm hay lưu tệp âm thanh</h3>
              <p className="download-muted">
                Chế độ <strong>Nghe chép</strong> và <strong>Luyện nói</strong> sử dụng dịch vụ đọc văn bản (TextToSpeech) và nhận diện giọng nói (SpeechRecognizer) của hệ điều hành Android. Dịch vụ giọng nói của thiết bị có thể xử lý âm thanh qua mạng; {BRAND.name} <strong>không lưu bản ghi âm</strong> và chỉ nhận văn bản kết quả để chấm điểm. Bạn luôn có thể chọn <strong>Nhập bằng bàn phím</strong> mà không cần cấp quyền micro.
              </p>
            </article>

            <article className="download-card guide-card-wide">
              <div className="guide-badge">
                <Lock size={18} aria-hidden />
                <span>Hạ tầng vận hành &amp; Cập nhật ứng dụng</span>
              </div>
              <h3>Vercel, Supabase và kiểm tra bản cập nhật APK</h3>
              <p className="download-muted">
                Website và API của {BRAND.name} vận hành trên <strong>Vercel</strong>; xác thực và cơ sở dữ liệu dùng <strong>Supabase</strong>. Khi ứng dụng Android kiểm tra cập nhật tại <strong>Cá nhân → Cập nhật ứng dụng</strong>, yêu cầu tải <code>release.json</code> và tệp APK từ <code>zhenda-app.vercel.app</code> <strong>không đính kèm thông tin tài khoản hay token xác thực</strong>. {BRAND.name} không bán dữ liệu người dùng và không gắn mạng quảng cáo bên thứ ba.
              </p>
            </article>
          </div>
        </section>

        <section className="download-section" aria-labelledby="rights-heading">
          <div className="download-card">
            <h2 id="rights-heading" className="info-card-title">4. Quyền kiểm soát dữ liệu và liên hệ</h2>
            <p className="download-muted">
              Bạn có thể chỉnh sửa, chuyển học phần giữa Công khai và Riêng tư hoặc xóa từng học phần và thư mục. Khi biểu mẫu xóa tài khoản mở, bạn có thể gửi yêu cầu riêng sau đăng nhập. Yêu cầu lưu mã tài khoản, thời điểm gửi, trạng thái và phản hồi để bạn và người vận hành theo dõi việc xử lý. Không đăng thông tin nhạy cảm hoặc yêu cầu xóa tài khoản lên GitHub Issues.
            </p>
            <div className="support-links-row">
              <Link href="/xoa-tai-khoan" className="z-button primary">
                <Trash2 size={18} aria-hidden />
                <span>Hướng dẫn xóa tài khoản</span>
              </Link>
              <Link href="/ho-tro" className="z-button outline">
                <LifeBuoy size={18} aria-hidden />
                <span>Trang hỗ trợ</span>
              </Link>
              <a
                href={BRAND.supportIssuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="z-button outline"
              >
                <span>GitHub Issues</span>
                <ExternalLink size={16} aria-hidden />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
