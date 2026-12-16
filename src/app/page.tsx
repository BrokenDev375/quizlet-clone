import Link from 'next/link'
import type { CSSProperties } from 'react'
import { BRAND } from '@/lib/brand'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkles, BookOpen, Brain, FileCheck2, Gamepad2, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-full">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-border/40">
        {/* Glow gradients background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] yuban-hero-glow blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-semibold shadow-xs">
            <Sparkles className="size-3.5" />
            {BRAND.tagline}
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight max-w-4xl mx-auto text-balance leading-tight">
            Ghi nhớ và giao tiếp cùng{' '}
            <span className="yuban-word-gradient">
              {BRAND.shortName}
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Tự học tiếng Trung, tiếng Anh và ôn kiến thức mỗi ngày với flashcard, bài kiểm tra, nghe nói và hội thoại.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/sets/new">
              <Button size="lg" className="h-12 px-8 rounded-full yuban-action text-white font-bold text-base shadow-xl shadow-brand-500/25 gap-2">
                Tạo học phần miễn phí <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button size="lg" variant="outline" className="h-12 px-8 rounded-full font-semibold text-base border-border hover:bg-muted/60">
                Khám phá kho học phần
              </Button>
            </Link>
          </div>

          {/* Interactive Preview Card Mockup */}
          <div className="max-w-2xl mx-auto pt-8">
            <div className="relative p-6 sm:p-8 rounded-2xl border-2 border-brand-500/30 bg-card/80 backdrop-blur-md shadow-2xl text-left space-y-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground border-b border-border/40 pb-3">
                <span className="font-bold uppercase tracking-wider text-brand-600">Thẻ mẫu • Tiếng Trung Giao Tiếp</span>
                <Badge variant="success" className="text-[10px]">Đã ghi nhớ</Badge>
              </div>
              <div className="py-4 text-center">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  你好
                </h3>
                <p className="text-sm text-muted-foreground mt-2 italic">
                  Nǐ hǎo • Lời chào
                </p>
                <p className="text-base text-foreground/90 font-medium mt-3 bg-brand-50/50 dark:bg-brand-950/40 py-2 px-4 rounded-xl inline-block border border-brand-500/20">
                  Xin chào — bắt đầu một cuộc trò chuyện
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                <span>Ví dụ thẻ từ vựng • Chữ Hán và Pinyin</span>
                <span className="text-brand-600 font-semibold">Học cùng Yuban</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 LEARNING MODES SECTION */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="brand" className="text-xs">Chế độ học đa dạng</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            4 Phương thức ôn luyện toàn diện
          </h2>
          <p className="text-muted-foreground text-sm">
            Tùy biến cách bạn học để phù hợp với từng giai đoạn tiếp thu và ôn thi
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Flashcards */}
          <Card style={{ '--mode-color': '#7c3aed' } as CSSProperties} className="yuban-mode-tile border-border/80 bg-card hover:shadow-lg transition">
            <CardContent className="p-6 space-y-4">
              <div className="yuban-mode-icon size-12 rounded-xl flex items-center justify-center">
                <BookOpen className="size-6" />
              </div>
              <h3 className="text-lg font-bold">Thẻ ghi nhớ (Flashcards)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Lật thẻ 3D trực quan, hỗ trợ phím tắt bàn phím và phát âm chuẩn để làm quen với từ vựng mới.
              </p>
            </CardContent>
          </Card>

          {/* Learn Mode */}
          <Card style={{ '--mode-color': '#1d4ed8' } as CSSProperties} className="yuban-mode-tile border-border/80 bg-card hover:shadow-lg transition">
            <CardContent className="p-6 space-y-4">
              <div className="yuban-mode-icon size-12 rounded-xl flex items-center justify-center">
                <Brain className="size-6" />
              </div>
              <h3 className="text-lg font-bold">Chế độ Học (Learn)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Trắc nghiệm 4 đáp án thông minh, tự động phân loại từ chưa nhớ và lặp lại cho đến khi thành thạo.
              </p>
            </CardContent>
          </Card>

          {/* Test Mode */}
          <Card style={{ '--mode-color': '#047857' } as CSSProperties} className="yuban-mode-tile border-border/80 bg-card hover:shadow-lg transition">
            <CardContent className="p-6 space-y-4">
              <div className="yuban-mode-icon size-12 rounded-xl flex items-center justify-center">
                <FileCheck2 className="size-6" />
              </div>
              <h3 className="text-lg font-bold">Chế độ Kiểm tra (Test)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Mô phỏng bài thi thực tế với trắc nghiệm, đúng/sai và tự luận để đánh giá chính xác năng lực.
              </p>
            </CardContent>
          </Card>

          {/* Match Game */}
          <Card style={{ '--mode-color': '#b45309' } as CSSProperties} className="yuban-mode-tile border-border/80 bg-card hover:shadow-lg transition">
            <CardContent className="p-6 space-y-4">
              <div className="yuban-mode-icon size-12 rounded-xl flex items-center justify-center">
                <Gamepad2 className="size-6" />
              </div>
              <h3 className="text-lg font-bold">Ghép thẻ (Match Game)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Trò chơi ghép thuật ngữ với định nghĩa tốc độ cao có bấm giờ, tạo động lực học tập hào hứng.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="py-16 yuban-closing text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Sẵn sàng nâng cao hiệu quả học tập ngay hôm nay?
          </h2>
          <p className="text-white/90 text-sm sm:text-base max-w-xl mx-auto">
            Tạo bộ thẻ của riêng bạn và bắt đầu luyện tập cùng Yuban SelfLingo.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button size="lg" className="bg-white text-brand-900 hover:bg-white/90 font-bold px-8 rounded-full shadow-xl">
                Bắt đầu miễn phí ngay
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
