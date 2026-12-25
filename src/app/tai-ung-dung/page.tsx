import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Compass,
  Download,
  HardDrive,
  Info,
  LifeBuoy,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { AndroidCopyHashButton } from '@/components/AndroidCopyHashButton'
import {
  androidVersionLabel,
  formatApkSize,
  readAndroidRelease,
} from '@/lib/android-release'
import { BRAND } from '@/lib/brand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tải ứng dụng Android',
  description: `Tải tệp cài đặt APK chính thức của ${BRAND.name} cho Android để học từ vựng ngoại tuyến và đồng bộ tiến độ cùng website.`,
  openGraph: {
    title: `Tải ứng dụng Android | ${BRAND.name}`,
    description: `Tải tệp cài đặt APK chính thức của ${BRAND.name} cho Android để học từ vựng ngoại tuyến và đồng bộ tiến độ cùng website.`,
    url: '/tai-ung-dung',
  },
}

export default async function AndroidDownloadPage() {
  const state = await readAndroidRelease()
  const isAndroid = /\bAndroid\b/i.test((await headers()).get('user-agent') ?? '')
  const webButton = (
    <Link href="/explore" className={isAndroid ? 'z-button outline' : 'z-button primary download-cta'}>
      <Compass size={19} aria-hidden />
      <span>Học ngay trên web</span>
    </Link>
  )

  return (
    <div className="download-page">
      <div className="wrap download-stack">
        {/* Hero / Release Banner */}
        <section className="page-intro download-hero" aria-labelledby="download-heading">
          <div className="download-hero-copy">
            <span className="download-pill">
              {isAndroid ? <Smartphone size={16} aria-hidden /> : <Monitor size={16} aria-hidden />}
              {isAndroid ? 'Ứng dụng Android' : 'Web và Android'}
            </span>
            <h1 id="download-heading">{isAndroid ? `Tải ${BRAND.name} cho Android` : `Học cùng ${BRAND.name} trên web`}</h1>
            <p>
              {isAndroid
                ? 'Tải bộ thẻ về điện thoại để học khi không có mạng. Dùng cùng tài khoản trên web để tiếp tục học trên máy tính.'
                : 'Trên máy tính, bạn có thể học ngay trong trình duyệt mà không cần cài đặt. Nếu muốn học ngoại tuyến trên điện thoại Android, hãy mở trang này trên điện thoại để tải ứng dụng.'}
            </p>

            {state.status === 'available' ? (
              <div className="download-actions">
                {!isAndroid && webButton}
                <a
                  href={state.release.apkUrl}
                  download={`Zhenda-${state.release.versionName}.apk`}
                  className={isAndroid ? 'z-button primary download-cta' : 'z-button outline'}
                >
                  <Download size={20} aria-hidden />
                  <span>Tải cho Android (APK)</span>
                </a>
                {isAndroid && webButton}
              </div>
            ) : (
              <div className="download-unavailable" role="status">
                <div className="download-unavailable-head">
                  <Info size={20} aria-hidden />
                  <strong>Bản tải Android hiện đang tạm đóng</strong>
                </div>
                <p>
                  {state.reason === 'disabled'
                    ? 'Kênh phát hành chính thức đang tạm dừng hoặc đang chuẩn bị phiên bản mới. Bạn có thể tiếp tục học ngay trên website.'
                    : 'Thông tin bản phát hành chưa sẵn sàng để tải xuống lúc này. Bạn có thể tiếp tục sử dụng đầy đủ các tính năng học trên website.'}
                </p>
                <div className="download-actions">
                  <Link href="/explore" className="z-button primary">
                    <Compass size={19} aria-hidden />
                    <span>Khám phá học phần trên web</span>
                  </Link>
                  <Link href="/dashboard" className="z-button outline">
                    <span>Mở thư viện của tôi</span>
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Image
            className="download-mascot"
            src="/zhenda-study.svg"
            alt={`Linh vật ${BRAND.name} đồng hành học ngoại ngữ trên điện thoại`}
            width={240}
            height={180}
            unoptimized
          />
        </section>

        {/* Release Details & SHA-256 (only when available) */}
        {state.status === 'available' && (() => {
          const { release } = state
          const size = formatApkSize(release.sizeBytes)
          return (
            <>
              <section className="download-section" aria-labelledby="release-info-heading">
                <div className="section-heading">
                  <h2 id="release-info-heading">Ứng dụng Android</h2>
                </div>

                <dl className="release-meta-grid">
                  <div className="release-meta-card">
                    <dt>
                      <Sparkles size={16} aria-hidden />
                      Phiên bản
                    </dt>
                    <dd>
                      <strong>{release.versionName}</strong>
                    </dd>
                  </div>

                  <div className="release-meta-card">
                    <dt>
                      <Smartphone size={16} aria-hidden />
                      Yêu cầu Android
                    </dt>
                    <dd>
                      <strong>{androidVersionLabel(release.minSdk)}</strong>
                    </dd>
                  </div>

                  <div className="release-meta-card">
                    <dt>
                      <HardDrive size={16} aria-hidden />
                      Dung lượng tệp APK
                    </dt>
                    <dd>
                      <strong>{size.compact}</strong>
                    </dd>
                  </div>
                </dl>

                <details className="download-technical">
                  <summary>Thông tin kỹ thuật</summary>
                  <div className="checksum-head">
                    <div className="checksum-title">
                      <ShieldCheck size={20} aria-hidden />
                      <h3>Mã kiểm tra SHA-256</h3>
                    </div>
                    <AndroidCopyHashButton value={release.sha256} />
                  </div>
                  <p className="download-muted">
                    Mã này dùng để kiểm tra tệp APK đã tải. Bạn không cần nhập mã khi cài đặt.
                  </p>
                  <code className="checksum-code" data-testid="release-sha256">
                    {release.sha256}
                  </code>
                  <p className="download-muted">
                    {release.applicationId} · Mã phiên bản {release.versionCode} · {size.exactBytes} · Kênh {release.channel}
                  </p>
                  <a href="/android/updates/release.json" target="_blank" rel="noopener noreferrer">
                    Xem tệp release.json
                  </a>
                </details>

                {/* Release Notes */}
                {release.notes.length > 0 && (
                  <div className="download-card">
                    <h3>Ghi chú phiên bản {release.versionName}</h3>
                    <ul className="download-list">
                      {release.notes.map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </>
          )
        })()}

        {/* Installation & Update Guides */}
        <section className="download-section" aria-labelledby="guide-heading">
          <div className="section-heading">
            <h2 id="guide-heading">Cài đặt và cập nhật trên Android</h2>
          </div>

          <div className="guide-grid">
            <article className="download-card">
              <div className="guide-badge">
                <Download size={18} aria-hidden />
                <span>Cài đặt lần đầu</span>
              </div>
              <h3>Cách cài đặt trên điện thoại Android</h3>
              <ol className="download-steps">
                <li>
                  Trên điện thoại Android, mở trang này tại <strong>zhenda-app.vercel.app</strong> và chọn <strong>Tải cho Android (APK)</strong> khi có bản tải.
                </li>
                <li>
                  Mở tệp vừa tải trong thông báo hoàn tất hoặc ứng dụng <strong>Tệp / Tải xuống (Downloads)</strong>.
                </li>
                <li>
                  Nếu Android yêu cầu, bật quyền <strong>Cài đặt ứng dụng không xác định</strong> cho trình duyệt đang dùng rồi bấm <strong>Cài đặt</strong> để xác nhận.
                </li>
              </ol>
            </article>

            <article className="download-card">
              <div className="guide-badge">
                <RefreshCw size={18} aria-hidden />
                <span>Đã có bản chính thức</span>
              </div>
              <h3>Cập nhật trực tiếp trong ứng dụng</h3>
              <p className="download-muted">
                Nếu bạn đang cài sẵn bản chính thức (release), <strong>không cần gỡ ứng dụng</strong> khi cập nhật bản mới:
              </p>
              <ol className="download-steps">
                <li>
                  Mở {BRAND.name} trên điện thoại và vào mục <strong>Cá nhân → Cập nhật ứng dụng</strong>.
                </li>
                <li>
                  Ứng dụng tự động kiểm tra phiên bản mới ngay khi bạn mở mục này.
                </li>
                <li>
                  Bấm tải, chờ ứng dụng kiểm tra tệp và chữ ký rồi xác nhận cập nhật để cài đè, giữ nguyên tài khoản và học phần đã tải.
                </li>
              </ol>
            </article>

            <article className="download-card guide-card-wide">
              <div className="guide-badge warn">
                <ShieldCheck size={18} aria-hidden />
                <span>Chuyển từ bản thử nghiệm (Debug)</span>
              </div>
              <h3>Chuyển dữ liệu khi đang dùng bản thử nghiệm (Debug) cũ</h3>
              <p className="download-muted">
                Bản thử nghiệm (debug) và bản chính thức (release) dùng hai khóa ký khác nhau nên Android không cho cài đè trực tiếp. Nếu bạn còn bộ thẻ tải ngoại tuyến hoặc tiến độ chưa đồng bộ, hãy chuyển dữ liệu trước khi đổi sang bản chính thức:
              </p>
              <ol className="download-steps">
                <li>
                  Trên bản thử nghiệm (từ 0.18.0), vào <strong>Cá nhân → Chuyển dữ liệu sang bản mới</strong>, đặt mật khẩu bảo vệ tệp (tối thiểu 12 ký tự) và lưu tệp mã hóa ra thư mục <strong>Tải xuống</strong>.
                </li>
                <li>
                  Chờ ứng dụng đọc lại và báo kiểm tra tệp thành công. Giữ tệp và mật khẩu cho tới khi khôi phục xong.
                </li>
                <li>
                  Kiểm tra lại mật khẩu tệp và thông tin đăng nhập. Khi đã giữ đủ dữ liệu cần thiết của từng tài khoản và hồ sơ Android đang dùng, gỡ bản thử nghiệm rồi cài bản chính thức. Gỡ ứng dụng sẽ xóa dữ liệu riêng của bản cũ, vì vậy cần giữ tệp chuyển trong <strong>Tải xuống</strong>.
                </li>
                <li>
                  Sau khi cài bản chính thức từ trang này, đăng nhập đúng tài khoản đã xuất tệp rồi vào mục khôi phục để nạp lại học phần, đề AI và hàng đợi trước khi bắt đầu học.
                </li>
              </ol>
            </article>
          </div>
        </section>

        {/* Support, Privacy & Account Deletion */}
        <section className="download-section" aria-labelledby="download-support-heading">
          <div className="download-card">
            <h2 id="download-support-heading" className="info-card-title">Hỗ trợ, quyền riêng tư và dữ liệu tài khoản</h2>
            <p className="download-muted">
              Cần báo lỗi khi cài đặt, xem cách {BRAND.name} xử lý dữ liệu học tập hay tìm hiểu cách xóa dữ liệu và tài khoản?
            </p>
            <div className="support-links-row">
              <Link href="/ho-tro" className="z-button outline">
                <LifeBuoy size={18} aria-hidden />
                <span>Hỗ trợ và báo lỗi</span>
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
