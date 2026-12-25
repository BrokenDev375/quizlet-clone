import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Bug,
  Download,
  ExternalLink,
  HelpCircle,
  LifeBuoy,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { BRAND } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Hỗ trợ và báo lỗi',
  description: `Kênh hỗ trợ, báo lỗi, câu hỏi thường gặp và liên kết quyền riêng tư của ${BRAND.name}.`,
  openGraph: {
    title: `Hỗ trợ và báo lỗi | ${BRAND.name}`,
    description: `Kênh hỗ trợ, báo lỗi, câu hỏi thường gặp và liên kết quyền riêng tư của ${BRAND.name}.`,
    url: '/ho-tro',
  },
}

export default function SupportPage() {
  const bugReportUrl = `${BRAND.supportNewIssueUrl}?title=${encodeURIComponent('[Báo lỗi] ')}`

  return (
    <div className="download-page info-page">
      <div className="wrap download-stack">
        <section className="page-intro download-hero" aria-labelledby="support-heading">
          <div className="download-hero-copy">
            <span className="download-pill">
              <LifeBuoy size={16} aria-hidden />
              Trung tâm hỗ trợ {BRAND.name}
            </span>
            <h1 id="support-heading">Hỗ trợ và báo lỗi</h1>
            <p>
              Gặp sự cố khi cài đặt Android, đồng bộ học phần hay học ngoại tuyến? Gửi báo cáo trực tiếp qua GitHub Issues của dự án để nhóm phát triển theo dõi và phản hồi.
            </p>
            <div className="download-actions">
              <a
                href={bugReportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="z-button primary download-cta"
              >
                <MessageSquarePlus size={20} aria-hidden />
                <span>Gửi báo lỗi trên GitHub Issues</span>
                <ExternalLink size={16} aria-hidden />
              </a>
              <a
                href={BRAND.supportIssuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="z-button outline"
              >
                <Bug size={18} aria-hidden />
                <span>Xem danh sách vấn đề đã ghi nhận</span>
              </a>
            </div>
          </div>
        </section>

        <section className="download-section" aria-labelledby="report-checklist-heading">
          <div className="section-heading">
            <h2 id="report-checklist-heading">Thông tin nên gửi kèm khi báo lỗi</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <Bug size={18} aria-hidden />
                <span>Giúp tái hiện nhanh</span>
              </div>
              <h3>Nội dung cần mô tả</h3>
              <ol className="download-steps">
                <li>
                  Nền tảng đang dùng: <strong>Android</strong> (xem phiên bản tại <strong>Cá nhân → Cập nhật ứng dụng</strong>, kèm dòng máy và phiên bản Android) hoặc <strong>Website</strong> (tên trình duyệt).
                </li>
                <li>
                  Các bước thực hiện ngay trước khi xảy ra lỗi và thông báo lỗi hiển thị trên màn hình.
                </li>
                <li>
                  Trạng thái mạng lúc gặp lỗi (Wi-Fi, 4G/5G hoặc đang học ngoại tuyến).
                </li>
              </ol>
            </article>

            <article className="download-card">
              <div className="guide-badge warn">
                <ShieldCheck size={18} aria-hidden />
                <span>Bảo mật khi gửi báo cáo</span>
              </div>
              <h3>Không đăng thông tin nhạy cảm công khai</h3>
              <p className="download-muted">
                GitHub Issues là kênh công khai. Trước khi gửi mô tả hoặc đính kèm ảnh chụp màn hình, vui lòng kiểm tra:
              </p>
              <ul className="download-list">
                <li>Không gửi mật khẩu tài khoản, mật khẩu tệp chuyển <code>.zhenda</code> hay mã token đăng nhập.</li>
                <li>Che địa chỉ email, thông báo cá nhân hoặc nội dung riêng tư trên ảnh chụp màn hình.</li>
                <li>Xem <Link href="/xoa-tai-khoan">hướng dẫn xóa dữ liệu và tình trạng tiếp nhận yêu cầu</Link>. Không đăng yêu cầu xác minh tài khoản lên GitHub.</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="download-section" aria-labelledby="faq-heading">
          <div className="section-heading">
            <h2 id="faq-heading">Câu hỏi thường gặp</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <RefreshCw size={18} aria-hidden />
                <span>Cập nhật Android</span>
              </div>
              <h3>Cập nhật phiên bản mới có cần gỡ ứng dụng không?</h3>
              <p className="download-muted">
                <strong>Không.</strong> Nếu bạn đang dùng bản chính thức (release), chỉ cần mở <strong>Cá nhân → Cập nhật ứng dụng</strong> để tải và cài đè, giữ nguyên phiên đăng nhập và học phần đã tải. Chỉ trường hợp chuyển từ bản thử nghiệm (debug) cũ mới cần xuất tệp mã hóa ở <strong>Cá nhân → Chuyển dữ liệu sang bản mới</strong> trước khi đổi bản.
              </p>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <HelpCircle size={18} aria-hidden />
                <span>Học ngoại tuyến &amp; Đồng bộ</span>
              </div>
              <h3>Mất mạng khi đang học có bị mất tiến độ không?</h3>
              <p className="download-muted">
                Với các học phần đã bấm <strong>Tải về</strong> trên Android, tiến độ chế độ Học (Learn) và vị trí thẻ được lưu bền vững trên máy và tự động đồng bộ lại khi có mạng. Bạn cũng có thể bấm <strong>Đồng bộ ngay</strong> ở biểu ngữ trên mục Thư viện hoặc Cá nhân.
              </p>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <HelpCircle size={18} aria-hidden />
                <span>Luyện nói &amp; Micro</span>
              </div>
              <h3>Không cấp quyền micro có dùng được Luyện nói không?</h3>
              <p className="download-muted">
                Có. Nếu thiết bị chưa bật quyền micro hoặc chưa cài dịch vụ nhận diện giọng nói, bạn chỉ cần chọn <strong>Nhập bằng bàn phím</strong> ngay trên màn hình Luyện nói để tiếp tục luyện và kiểm tra đáp án bình thường.
              </p>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <ShieldCheck size={18} aria-hidden />
                <span>Toàn vẹn tệp cài đặt</span>
              </div>
              <h3>Làm sao kiểm tra tệp APK tải về có chính chủ không?</h3>
              <p className="download-muted">
                Chỉ tải APK từ trang <Link href="/tai-ung-dung">Tải ứng dụng</Link> chính thức của {BRAND.name} và đối chiếu mã băm <strong>SHA-256</strong> với tệp <a href="/android/updates/release.json" target="_blank" rel="noopener noreferrer">release.json</a>. Khi cập nhật trong ứng dụng, {BRAND.name} tự kiểm tra cả SHA-256 lẫn chữ ký số trước khi mở trình cài Android.
              </p>
            </article>
          </div>
        </section>

        <section className="download-section" aria-labelledby="support-related-heading">
          <div className="download-card">
            <h2 id="support-related-heading" className="info-card-title">Liên kết hữu ích khác</h2>
            <div className="support-links-row">
              <Link href="/tai-ung-dung" className="z-button outline">
                <Download size={18} aria-hidden />
                <span>Tải ứng dụng Android</span>
              </Link>
              <Link href="/quyen-rieng-tu" className="z-button outline">
                <ShieldCheck size={18} aria-hidden />
                <span>Chính sách quyền riêng tư</span>
              </Link>
              <Link href="/xoa-tai-khoan" className="z-button outline">
                <Trash2 size={18} aria-hidden />
                <span>Hướng dẫn xóa tài khoản</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
