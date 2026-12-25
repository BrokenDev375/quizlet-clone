import Link from 'next/link'
import { BrandLogo } from './BrandLogo'
import { BRAND } from '@/lib/brand'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Link href="/"><BrandLogo compact /></Link>
        <nav aria-label="Liên kết cuối trang">
          <Link href="/explore">Khám phá</Link>
          <Link href="/dashboard">Thư viện</Link>
          <Link href="/sets/new">Tạo học phần</Link>
          <Link href="/tai-ung-dung">Tải ứng dụng</Link>
          <Link href="/ho-tro">Hỗ trợ</Link>
          <Link href="/quyen-rieng-tu">Quyền riêng tư</Link>
          <Link href="/xoa-tai-khoan">Xóa tài khoản</Link>
        </nav>
        <p>© {new Date().getFullYear()} {BRAND.name}</p>
      </div>
    </footer>
  )
}
