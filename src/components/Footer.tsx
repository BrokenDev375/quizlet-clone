import Link from 'next/link'
import { Heart } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { BRAND } from '@/lib/brand'

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/20 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-black text-lg text-foreground">
              <BrandLogo compact />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {BRAND.tagline}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Tính năng học tập</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/explore" className="hover:text-foreground transition">Thẻ ghi nhớ (Flashcards)</Link></li>
              <li><Link href="/explore" className="hover:text-foreground transition">Chế độ Học (Learn Mode)</Link></li>
              <li><Link href="/explore" className="hover:text-foreground transition">Chế độ Kiểm tra (Test Mode)</Link></li>
              <li><Link href="/explore" className="hover:text-foreground transition">Trò chơi Ghép thẻ (Match Game)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Tài nguyên</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/explore" className="hover:text-foreground transition">Khám phá học phần</Link></li>
              <li><Link href="/sets/new" className="hover:text-foreground transition">Tạo bộ thẻ mới</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground transition">Thư viện của bạn</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Cùng bạn tự học</h4>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              Luyện tiếng Trung, tiếng Anh và ôn kiến thức mỗi ngày qua từ vựng, nghe nói và hội thoại.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="size-3.5 text-rose-500 fill-rose-500" /> for efficient learning
          </p>
        </div>
      </div>
    </footer>
  )
}
