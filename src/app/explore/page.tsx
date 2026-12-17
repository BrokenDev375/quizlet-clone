'use client'

import { useEffect, useState, Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowRight, ArrowUpDown, BookOpen, Search, X } from 'lucide-react'
import { listSets } from '@/lib/api'
import type { FlashcardSet } from '@/types/database.types'

const sizes = [
  { label: 'Tất cả', accepts: () => true },
  { label: 'Dưới 20 thẻ', accepts: (count: number) => count < 20 },
  { label: '20–50 thẻ', accepts: (count: number) => count >= 20 && count <= 50 },
  { label: 'Trên 50 thẻ', accepts: (count: number) => count > 50 },
]
const colors = ['cards', 'bulb', 'test', 'match']

function Catalog({ initial }: { initial: string }) {
  const [query, setQuery] = useState(initial)
  const [size, setSize] = useState(0)
  const [sort, setSort] = useState('recent')
  const [retry, setRetry] = useState(0)
  const [result, setResult] = useState<{ query: string; sets?: FlashcardSet[] }>()
  const keyword = query.trim()
  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      listSets(keyword)
        .then(({ sets }) => { if (active) setResult({ query: keyword, sets }) })
        .catch(() => { if (active) setResult({ query: keyword }) })
    }, keyword ? 240 : 0)
    return () => { clearTimeout(timer); active = false }
  }, [keyword, retry])
  const items = (result?.sets ?? []).filter(s => sizes[size].accepts(s.card_count ?? 0))
  if (sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title, 'vi', { numeric: true }))
  if (sort === 'size') items.sort((a, b) => (b.card_count ?? 0) - (a.card_count ?? 0))
  const pending = result?.query !== keyword

  return (
    <div className="wrap catalog">
      <section className="page-intro">
        <div>
          <h1>Khám phá học phần</h1>
          <p>Tìm bộ thẻ công khai do cộng đồng chia sẻ.</p>
          <div className="site-search">
            <Search size={21} aria-hidden />
            <input type="text" aria-label="Tìm theo tên học phần" placeholder="Nhập tên học phần..."
              value={query} onChange={e => setQuery(e.target.value)} />
            {query && <button className="icon-button" aria-label="Xóa từ khóa" onClick={() => setQuery('')}><X size={19} /></button>}
          </div>
        </div>
        <Image width={192} height={182} src="/zhenda-panda.svg" alt="" loading="eager" unoptimized />
      </section>
      <div className="catalog-tools">
        <div role="group" aria-label="Lọc theo số thẻ">
          {sizes.map(({ label }, i) => (
            <button key={label} aria-pressed={i === size} onClick={() => setSize(i)}>{label}</button>
          ))}
        </div>
        <label><ArrowUpDown size={17} aria-hidden />
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sắp xếp học phần">
            <option value="recent">Mới nhất</option>
            <option value="size">Nhiều thẻ nhất</option>
            <option value="title">Tên A–Z</option>
          </select>
        </label>
      </div>
      <div className="section-heading">
        <h2>{keyword ? 'Kết quả tìm kiếm' : 'Học phần cộng đồng'}</h2>
        {!pending && result?.sets && <span aria-live="polite">{items.length} học phần</span>}
      </div>
      {pending ? <Loading /> : !result?.sets ? (
        <div className="empty-panel" role="alert">
          <p>Không tải được học phần. Kiểm tra kết nối rồi thử lại.</p>
          <button className="z-button outline" onClick={() => { setResult(undefined); setRetry(retry + 1) }}>Thử lại</button>
        </div>
      ) : !items.length ? (
        <div className="empty-panel" role="status">
          <p>Chưa tìm thấy học phần phù hợp.</p>
          {(query || size > 0) && <button className="z-button outline" onClick={() => { setQuery(''); setSize(0) }}>Xóa bộ lọc</button>}
          <Link className="z-button primary" href="/sets/new">Tạo học phần mới</Link>
        </div>
      ) : <div className="catalog-grid">
        {items.map(s => (
          <Link key={s.id} href={`/sets/${s.id}`} className="catalog-item" data-mode={colors[s.id.charCodeAt(0) % colors.length]}>
            <div className="cover"><BookOpen size={25} aria-hidden /></div>
            <div className="min-w-0">
              <h3 className="line-clamp-2">{s.title}</h3>
              {s.description && <p className="line-clamp-1">{s.description}</p>}
              <span>{s.card_count ?? 0} thẻ</span>
            </div>
            <ArrowRight className="ml-auto shrink-0" size={20} aria-hidden />
          </Link>
        ))}
      </div>}
    </div>
  )
}

function Loading() {
  return <p role="status" className="empty-panel">Đang tải học phần…</p>
}

function ExploreContent() {
  const initial = useSearchParams().get('q') ?? ''
  return <Catalog key={initial} initial={initial} />
}

export default function ExplorePage() {
  return <Suspense fallback={<Loading />}><ExploreContent /></Suspense>
}
