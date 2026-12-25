import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Compass, Plus, Smartphone } from 'lucide-react'
import { PracticeModes } from '@/components/PracticeModes'
import { BRAND } from '@/lib/brand'

export default function Home() {
  return (
    <div className="landing">
      <section className="study-hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <h1>Học ngoại ngữ,<br /><span>vui mỗi ngày!
              <svg viewBox="0 0 310 19" aria-hidden="true">
                <path d="M3 13Q125 -8 296 8Q318 13 301 16Q158 7 6 18Q-1 18 3 13Z" fill="currentColor" />
              </svg>
            </span></h1>
            <p>Cùng {BRAND.name} ghi nhớ từ vựng, luyện nghe nói và tự tin giao tiếp qua thẻ ghi nhớ và trò chơi tương tác.</p>
            <div className="hero-links">
              <Link className="z-button primary" href="/signup">Bắt đầu miễn phí <ArrowRight size={21} /></Link>
              <Link className="z-button outline" href="/explore"><Compass size={21} /> Khám phá học phần</Link>
            </div>
          </div>
          <Image className="hero-scene" src="/zhenda-study.svg" alt="Gấu trúc Zhenda đeo tai nghe và đọc sách" width={640} height={480} preload unoptimized />
        </div>
        <svg className="hero-wave" viewBox="0 0 1440 66" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 25C315 -32 660 88 1072 31Q1314 -5 1440 13V67H0Z" fill="currentColor" />
        </svg>
      </section>
      <PracticeModes />
      <section className="wrap build-banner">
        <div>
          <h2>Tự tạo bộ thẻ của bạn</h2>
          <p>Nhập từ vựng từ Excel hoặc tự viết từng thẻ với phiên âm và ví dụ.</p>
        </div>
        <div className="build-banner-actions">
          <Link className="z-button" href="/sets/new"><Plus size={20} /> Tạo học phần</Link>
          <Link className="z-button banner-secondary" href="/tai-ung-dung"><Smartphone size={20} /> Tải ứng dụng Android</Link>
        </div>
      </section>
    </div>
  )
}
