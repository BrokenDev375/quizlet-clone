'use client'

import type { User as AuthUser } from '@supabase/supabase-js'

import type { CSSProperties } from 'react'
import { useEffect, useEffectEvent, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FlashcardSet, Card as CardType, SetStudySession } from '@/types/database.types'
import { getSetDetail, request } from '@/lib/api'
import { getStudySession, saveStudySession, clearStudySession } from '@/lib/quiz/study-session'
import { canUseStudyShortcut } from '@/lib/quiz/keyboard-shortcuts'
import AddToFolderModal from '@/components/folders/AddToFolderModal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Brain, FileCheck2, Gamepad2, Mic, Headphones, MessageSquare, BookMarked, BookOpenText, Languages, Edit3, ChevronLeft, ChevronRight, RotateCw, Volume2, Shuffle, ArrowLeft, Lock, Globe, Trash2, Sparkles, Play, RotateCcw, FolderPlus } from 'lucide-react'

export default function SetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const setId = resolvedParams.id

  const [set, setSet] = useState<FlashcardSet | null>(null)
  const [cards, setCards] = useState<CardType[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isShuffled, setIsShuffled] = useState(false)
  const [savedSession, setSavedSession] = useState<SetStudySession | null>(null)
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      // Fetch Set info
      const { set: setData, cards: unpacked } = await getSetDetail(setId)

      setSet(setData)

      setCards(unpacked)
      const session = await getStudySession(setId)
      if (session && session.last_card_index > 0 && unpacked.length) {
        setSavedSession(session)
        if (session.last_mode === 'flashcard') {
          setCurrentIndex(Math.min(session.last_card_index, unpacked.length - 1))
        }
      }
      setLoading(false)
    }

    fetchData().catch(() => setLoading(false))
  }, [setId, supabase.auth])

  // Keyboard navigation


  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      const nextIdx = currentIndex + 1
      setIsFlipped(false)
      setCurrentIndex(nextIdx)
      saveStudySession({ setId, mode: 'flashcard', cardIndex: nextIdx })
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1
      setIsFlipped(false)
      setCurrentIndex(prevIdx)
      saveStudySession({ setId, mode: 'flashcard', cardIndex: prevIdx })
    }
  }

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5)
    setCards(shuffled)
    setCurrentIndex(0)
    setIsFlipped(false)
    setIsShuffled(true)
    saveStudySession({ setId, mode: 'flashcard', cardIndex: 0 })
  }

  const handleSpeak = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && text) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text.trim())
      if (/[\u4e00-\u9fa5]/.test(text)) {
        utterance.lang = 'zh-CN'
        utterance.rate = 0.85
      } else if (/[à-ỹÀ-Ỹ]/.test(text)) {
        utterance.lang = 'vi-VN'
      } else {
        utterance.lang = 'en-US'
        utterance.rate = 0.95
      }
      window.speechSynthesis.speak(utterance)
    }
  }

  const handleDeleteSet = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa học phần này không?')) return
    try {
      await request('sets/' + setId, 'DELETE')
    } catch {
      alert('Không thể xóa học phần. Vui lòng thử lại.')
      return
    }
    router.push('/dashboard')
  }

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
      if (!canUseStudyShortcut(e)) return
      if (e.code === 'Space') {
        e.preventDefault()
        setIsFlipped((prev) => !prev)
      } else if (e.code === 'ArrowRight') {
        handleNext()
      } else if (e.code === 'ArrowLeft') {
        handlePrev()
      }
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => onKeyDown(e)
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="inline-block size-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Đang tải học phần...</p>
      </div>
    )
  }

  if (!set) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Không tìm thấy học phần</h2>
        <p className="text-muted-foreground text-sm">Học phần này không tồn tại hoặc đã được chuyển sang chế độ riêng tư.</p>
        <Link href="/explore">
          <Button>Khám phá học phần khác</Button>
        </Link>
      </div>
    )
  }

  const currentCard = cards[currentIndex]
  const isOwner = user && user.id === set.owner_id
  const progressPercent = cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0

  return (
    <div className="wrap study-page space-y-8">
      {/* Top Breadcrumb & Metadata */}
      <div className="page-intro">
        <div>
          <Link href="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2 transition">
            <ArrowLeft className="size-4" />
            Tất cả học phần
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{set.title}</h1>
            {set.is_public ? (
              <Badge variant="secondary" className="gap-1 text-xs">
                <Globe className="size-3" /> Công khai
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1 text-xs">
                <Lock className="size-3" /> Riêng tư
              </Badge>
            )}
          </div>
          <div className="set-meta">
              <span>{cards.length} thẻ</span>
              {set.profiles?.username && <Link href={`/profile/${set.profiles.username}`}>
                {set.profiles.full_name || set.profiles.username}
              </Link>}
              {cards.length > 0 && <a className="z-button primary" href="#flashcard-arena">Học bằng thẻ <ChevronRight size={18} /></a>}
            </div>
            {set.description && (
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">{set.description}</p>
          )}
        </div>

        {/* Action Controls */}
        {user && (
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFolderModalOpen(true)}
              className="gap-1.5 border-brand-500/30 text-brand-600 dark:text-brand-400 hover:bg-brand-500/10"
            >
              <FolderPlus className="size-4" /> Lưu vào thư mục
            </Button>
            {isOwner && (
              <>
                <Link href={`/sets/${setId}/edit`}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Edit3 className="size-4" /> Sửa
                  </Button>
                </Link>
                <Button variant="outline" size="sm" aria-label="Xóa học phần" onClick={handleDeleteSet} className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="size-4" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Resume Learning Hero Banner */}
      {savedSession && savedSession.last_card_index > 0 && (
        <div className="p-4 rounded-2xl zhenda-resume border border-brand-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground flex items-center gap-2">
                <span>Tiếp tục tiến độ học trước đó</span>
                <Badge variant="outline" className="text-[10px] uppercase font-bold border-brand-500/40 text-brand-600 dark:text-brand-400">
                  {savedSession.last_mode}
                </Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                Bạn đang dừng lại ở <span className="font-bold text-foreground">Thẻ {savedSession.last_card_index + 1}</span> / {cards.length} thẻ
                {savedSession.last_batch_index ? ` (Phần ${savedSession.last_batch_index + 1})` : ''}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              size="sm"
              onClick={() => {
                if (savedSession.last_mode === 'flashcard') {
                  setCurrentIndex(Math.min(savedSession.last_card_index, cards.length - 1))
                  document.getElementById('flashcard-arena')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
                } else {
                  router.push(`/sets/${setId}/${savedSession.last_mode}`)
                }
              }}
              className="gap-1.5 text-xs bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-md shadow-brand-500/25"
            >
              <Play className="size-3.5 fill-current" /> Tiếp tục ngay
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                try {
                  await clearStudySession(setId)
                } catch {
                  alert('Chưa xóa được tiến độ. Vui lòng thử lại.')
                  return
                }
                setSavedSession(null)
                setCurrentIndex(0)
              }}
              className="text-xs text-muted-foreground hover:text-foreground"
              title="Xóa tiến độ và học lại từ đầu"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-black tracking-tight mb-4">Chọn cách học</h2>
      <div className="study-options grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* 1. Speaking */}
        <Link href={`/sets/${setId}/speak`} className="group">
          <div style={{ '--mode-color': '#be123c' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-rose-500/50 hover:bg-rose-50/20 dark:hover:bg-rose-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <Mic className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Luyện nói</p>
              <p className="text-xs text-muted-foreground truncate">Luyện phát âm</p>
            </div>
          </div>
        </Link>

        {/* 2. Hội thoại */}
        <Link href={`/sets/${setId}/dialogue`} className="group">
          <div style={{ '--mode-color': '#7e22ce' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-purple-500/50 hover:bg-purple-50/20 dark:hover:bg-purple-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <MessageSquare className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Hội thoại</p>
              <p className="text-xs text-muted-foreground truncate">Giao tiếp A/B</p>
            </div>
          </div>
        </Link>

        {/* 3. Ngữ pháp */}
        <Link href={`/sets/${setId}/grammar`} className="group">
          <div style={{ '--mode-color': '#4338ca' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-brand-500/50 hover:bg-brand-50/20 dark:hover:bg-brand-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <BookMarked className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Ngữ pháp</p>
              <p className="text-xs text-muted-foreground truncate">Sắp xếp câu</p>
            </div>
          </div>
        </Link>

        {/* 4. Đọc hiểu */}
        <Link href={`/sets/${setId}/reading`} className="group">
          <div style={{ '--mode-color': '#0f766e' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-teal-500/50 hover:bg-teal-50/20 dark:hover:bg-teal-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <BookOpenText className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Đọc hiểu</p>
              <p className="text-xs text-muted-foreground truncate">Bài đọc ngữ cảnh</p>
            </div>
          </div>
        </Link>

        {/* 5. Chế độ Học */}
        <Link href={`/sets/${setId}/learn`} className="group">
          <div style={{ '--mode-color': '#1d4ed8' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-xl border border-border/80 bg-card hover:border-blue-500/50 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <Brain className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Học</p>
              <p className="text-xs text-muted-foreground truncate">Thích ứng</p>
            </div>
          </div>
        </Link>

        {/* 6. Kiểm tra */}
        <Link href={`/sets/${setId}/test`} className="group">
          <div style={{ '--mode-color': '#047857' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-emerald-500/50 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <FileCheck2 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Kiểm tra</p>
              <p className="text-xs text-muted-foreground truncate">Làm bài thi</p>
            </div>
          </div>
        </Link>

        {/* 7. Nghe Chép */}
        <Link href={`/sets/${setId}/dictation`} className="group">
          <div style={{ '--mode-color': '#0e7490' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-cyan-500/50 hover:bg-cyan-50/20 dark:hover:bg-cyan-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <Headphones className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Nghe chép</p>
              <p className="text-xs text-muted-foreground truncate">Luyện chính tả</p>
            </div>
          </div>
        </Link>

        {/* 8. Ghép thẻ */}
        <Link href={`/sets/${setId}/match`} className="group">
          <div style={{ '--mode-color': '#c2410c' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-orange-500/50 hover:bg-orange-50/20 dark:hover:bg-orange-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <Gamepad2 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Ghép thẻ</p>
              <p className="text-xs text-muted-foreground truncate">Trò chơi tốc độ</p>
            </div>
          </div>
        </Link>

        {/* 9. Dịch câu AI */}
        <Link href={`/sets/${setId}/translate`} className="group">
          <div style={{ '--mode-color': '#b45309' } as CSSProperties} className="zhenda-mode-tile p-3.5 rounded-2xl border border-border/80 bg-card hover:border-amber-500/50 hover:bg-amber-50/20 dark:hover:bg-amber-950/20 flex items-center gap-3 transition shadow-xs">
            <div className="zhenda-mode-icon size-10 rounded-xl flex items-center justify-center shrink-0 transition">
              <Languages className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Dịch câu AI</p>
              <p className="text-xs text-muted-foreground truncate">Việt → Trung (HSK)</p>
            </div>
          </div>
        </Link>
      </div>

      {/* 3D Flashcard Player */}
      {cards.length > 0 ? (
        <div id="flashcard-arena" className="space-y-4">
          <div className="perspective-1000 w-full min-h-[340px] sm:min-h-[380px]">
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className={`relative w-full h-[340px] sm:h-[380px] rounded-2xl cursor-pointer transition-transform duration-500 transform-style-3d shadow-xl shadow-brand-500/5 select-none ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* FRONT (Term) */}
              <div
                className="absolute inset-0 w-full h-full rounded-2xl border-2 border-border/80 bg-gradient-to-b from-card to-card/90 p-8 flex flex-col justify-between backface-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider">Thuật ngữ</span>
                  <button
                    tabIndex={isFlipped ? -1 : 0} onClick={(e) => handleSpeak(currentCard.term, e)}
                    className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition"
                    title="Phát âm"
                  >
                    <Volume2 className="size-5" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center px-4 space-y-2">
                  <p className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
                    {currentCard.term}
                  </p>
                  {currentCard.phonetic && (
                    <span className="text-sm sm:text-base font-mono text-brand-600 dark:text-brand-400 bg-brand-500/10 px-3 py-0.5 rounded-full border border-brand-500/20">
                      {currentCard.phonetic}
                    </span>
                  )}
                </div>

                <div className="text-center text-xs text-muted-foreground/70 font-medium">
                  Nhấn chuột hoặc phím Space để xem định nghĩa
                </div>
              </div>

              {/* BACK (Definition) */}
              <div
                className="absolute inset-0 w-full h-full rounded-2xl border-2 border-brand-500/40 bg-gradient-to-b from-brand-500/5 to-card p-8 flex flex-col justify-between backface-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <div className="flex items-center justify-between text-xs text-brand-600 dark:text-brand-400">
                  <span className="font-semibold uppercase tracking-wider">Định nghĩa</span>
                  <button
                    tabIndex={isFlipped ? 0 : -1} onClick={(e) => handleSpeak(currentCard.definition, e)}
                    className="p-2 rounded-full hover:bg-brand-100 dark:hover:bg-brand-950/60 text-brand-600 dark:text-brand-400 transition"
                    title="Phát âm"
                  >
                    <Volume2 className="size-5" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center px-4 space-y-2">
                  <p className="text-xl sm:text-3xl font-medium tracking-tight text-foreground leading-relaxed">
                    {currentCard.definition}
                  </p>
                  {currentCard.example_sentence && (
                    <p className="text-xs sm:text-sm text-muted-foreground italic max-w-md bg-muted/50 px-3 py-1.5 rounded-xl border border-border/40">
                      VD: {currentCard.example_sentence}
                    </p>
                  )}
                </div>

                <div className="text-center text-xs text-muted-foreground/70 font-medium">
                  Nhấn chuột để lật lại thuật ngữ
                </div>
              </div>
            </div>
          </div>

          {/* Flashcard Controls Bar */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShuffle}
                className={isShuffled ? 'border-brand-500 text-brand-600' : ''}
                title="Trộn thẻ ngẫu nhiên"
              >
                <Shuffle className="size-4" />
                <span className="hidden sm:inline">Trộn thẻ</span>
              </Button>
            </div>

            {/* Prev / Counter / Next */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                aria-label="Thẻ trước" onClick={handlePrev}
                disabled={currentIndex === 0}
                className="rounded-full size-10"
              >
                <ChevronLeft className="size-5" />
              </Button>

              <span className="text-sm font-bold min-w-[70px] text-center">
                {currentIndex + 1} / {cards.length}
              </span>

              <Button
                variant="outline"
                size="icon"
                aria-label="Thẻ tiếp theo" onClick={handleNext}
                disabled={currentIndex === cards.length - 1}
                className="rounded-full size-10"
              >
                <ChevronRight className="size-5" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFlipped(!isFlipped)}
                title="Lật thẻ"
              >
                <RotateCw className="size-4" />
                <span className="hidden sm:inline">Lật thẻ</span>
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="pt-2">
            <Progress value={progressPercent} indicatorClassName="bg-brand-600" />
          </div>
        </div>
      ) : (
        <div className="p-8 text-center border-2 border-dashed rounded-xl">
          <p className="text-muted-foreground">Học phần này chưa có thẻ nào.</p>
        </div>
      )}

      {/* Creator Info */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border/80">
        <div className="size-10 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-bold flex items-center justify-center">
          {set.profiles?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Tạo bởi</p>
          <Link href={`/profile/${set.profiles?.username}`} className="font-semibold text-sm hover:underline">
            {set.profiles?.full_name || set.profiles?.username || 'Người dùng'}
          </Link>
        </div>
      </div>

      {/* Full Cards List */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-xl font-bold tracking-tight">
            Thuật ngữ trong học phần này ({cards.length})
          </h2>
          {isOwner && (
            <Link href={`/sets/${setId}/edit`}>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs text-brand-600 dark:text-brand-400 border-brand-500/30 hover:bg-brand-500/10">
                <Edit3 className="size-3.5" /> Chỉnh sửa thẻ
              </Button>
            </Link>
          )}
        </div>

        <div className="space-y-3">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              className="p-4 sm:p-5 rounded-xl border border-border/80 bg-card/60 hover:border-brand-500/30 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 flex-1">
                <span className="text-xs font-bold text-muted-foreground/60 w-5 pt-0.5">
                  {idx + 1}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  <div>
                    <p className="font-semibold text-foreground">{card.term}</p>
                    {card.phonetic && (
                      <p className="text-xs font-mono text-brand-600 dark:text-brand-400 mt-0.5">
                        {card.phonetic}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-muted-foreground">{card.definition}</p>
                    {card.example_sentence && (
                      <p className="text-xs text-muted-foreground/80 italic mt-1">
                        VD: {card.example_sentence}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => handleSpeak(`${card.term}. ${card.definition}`)}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition"
                  title="Nghe phát âm"
                >
                  <Volume2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add to Folder Modal */}
      {user && set && (
        <AddToFolderModal
          isOpen={folderModalOpen}
          onClose={() => setFolderModalOpen(false)}
          setId={set.id}
          setTitle={set.title}
          userId={user.id}
        />
      )}
    </div>
  )
}
