'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowLeft, RotateCcw, Repeat, X, CircleX, CheckCircle2 } from 'lucide-react'

const modes = [
  { id: 'cards', title: 'Thẻ ghi nhớ', description: 'Lật thẻ để học từ mới' },
  { id: 'bulb', title: 'Học tập', description: 'Chọn nghĩa đúng của từ' },
  { id: 'test', title: 'Kiểm tra', description: 'Thử sức với câu hỏi nhanh' },
  { id: 'match', title: 'Ghép thẻ', description: 'Tìm các cặp từ tương ứng' },
] as const
type Mode = typeof modes[number]
const words = [
  ['你好', 'Nǐ hǎo', 'Xin chào'],
  ['朋友', 'Péngyou', 'Bạn bè'],
  ['谢谢', 'Xièxie', 'Cảm ơn'],
  ['再见', 'Zàijiàn', 'Tạm biệt'],
] as const

export function PracticeModes() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<Mode>()
  return (
    <section className="wrap practice" id="practice">
      <div className="section-heading">
        <h2>Chọn cách học của bạn</h2>
        <Link href="/explore">Xem học phần <ArrowRight size={18} /></Link>
      </div>
      <div className="mode-grid">
        {modes.map(item => (
          <button key={item.id} className="mode-card" data-mode={item.id} aria-haspopup="dialog"
            onClick={() => { setMode(item); dialog.current?.showModal() }}>
            <Image src={`/mode-${item.id}.svg`} width={102} height={89} alt="" unoptimized />
            <span className="mode-go"><ArrowRight size={19} /></span>
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="practice-dialog" aria-labelledby="trial-title" onClose={() => setMode(undefined)}>
        <div className="section-heading">
          <h2 id="trial-title">{mode?.title}</h2>
          <button className="icon-button" onClick={() => dialog.current?.close()} aria-label="Đóng bài học thử"><X /></button>
        </div>
        <p className="text-muted-foreground">Học thử · Tiếng Trung giao tiếp</p>
        {mode && <Lesson mode={mode.id} />}
      </dialog>
    </section>
  )
}

function Lesson({ mode }: { mode: Mode['id'] }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [answer, setAnswer] = useState<number>()
  const [score, setScore] = useState(0)
  const [matched, setMatched] = useState<number[]>([])
  const [pair, setPair] = useState<number>()
  const [mismatch, setMismatch] = useState<[number, number]>()
  const matching = mode === 'match'
  const flash = mode === 'cards'
  const total = words.length
  const finished = matching ? matched.length === total : index === total
  const reset = () => {
    setIndex(0); setAnswer(undefined); setFlipped(false); setScore(0)
    setMatched([]); setPair(undefined); setMismatch(undefined)
  }

  if (finished) return <div className="trial-done" role="status">
    <CheckCircle2 size={48} className="text-primary" />
    <h3>Hoàn thành bài học thử!</h3>
    <p>{matching ? 'Bạn đã ghép đúng tất cả các cặp.' : flash ? 'Bạn đã xem hết 4 thẻ.' : `Bạn đã trả lời đúng ${score}/${total} câu.`}</p>
    <Link href="/explore" className="z-button primary">Chọn bộ thẻ để học <ArrowRight size={18} /></Link>
    <button className="z-button" onClick={reset}><RotateCcw size={16} /> Thử lại</button>
  </div>

  if (matching) {
    const pick = (choice: number) => {
      setMismatch(undefined)
      if (pair === undefined || (pair < total) === (choice < total)) {
        setPair(choice === pair ? undefined : choice)
      } else {
        if (pair % total === choice % total) setMatched([...matched, choice % total])
        else setMismatch([pair, choice])
        setPair(undefined)
      }
    }
    return <>
      <div className="pair-grid">{[0, 6, 1, 7, 2, 5, 3, 4].map(choice => {
        const done = matched.includes(choice % total)
        const wrong = mismatch?.includes(choice)
        return <button key={choice} disabled={done} aria-pressed={choice === pair} onClick={() => pick(choice)}
          data-result={wrong ? 'wrong' : done ? 'correct' : undefined}>
          {wrong && <CircleX size={20} aria-hidden />}
          {done && <CheckCircle2 size={20} aria-hidden />}
          {words[choice % total][choice < total ? 0 : 2]}
        </button>
      })}</div>
      <p role="status" className={mismatch ? 'trial-error' : undefined}>{mismatch ? 'Chưa khớp, thử lại nhé!' : `Đã ghép ${matched.length}/${total} cặp. Chọn một từ và nghĩa của từ đó.`}</p>
    </>
  }

  const word = words[index]
  const test = mode === 'test'
  const go = (i: number) => { setIndex(i); setAnswer(undefined); setFlipped(false) }
  const next = <button className="z-button primary" disabled={!flash && answer === undefined} onClick={() => go(index + 1)}>
    {index + 1 === total ? 'Hoàn thành' : 'Tiếp theo'} <ArrowRight size={18} />
  </button>
  const translation = [2, 0, 3, 1][index]
  const correct = test ? (index % 2 === 0 ? 0 : 1) : index
  return <>
    <div aria-live="polite" className="trial-word">
      {flash ? <button onClick={() => setFlipped(!flipped)}>
        <strong>{flipped ? word[2] : word[0]}</strong>
        {flipped ? word[0] : word[1]}
        <span><Repeat size={17} /> Lật thẻ</span>
      </button> : <>
        <strong>{word[0]}</strong>{word[1]}
        <p>{test ? `Từ này có nghĩa là “${words[index % 2 === 0 ? index : translation][2]}”?` : 'Từ này có nghĩa là gì?'}</p>
      </>}
    </div>
    {!flash && <>
      <div className="pair-grid">
        {(test ? [0, 1] : [2, 0, 3, 1]).map(choice => {
          const right = answer !== undefined && choice === correct
          const wrong = answer === choice && !right
          return <button key={choice} onClick={() => { setAnswer(choice); if (choice === correct) setScore(score + 1) }}
            disabled={answer !== undefined} aria-pressed={answer === choice}
            data-result={wrong ? 'wrong' : right ? 'correct' : undefined}>
            {wrong && <CircleX size={20} aria-hidden />}
            {right && <CheckCircle2 size={20} aria-hidden />}
            {test ? ['Đúng', 'Sai'][choice] : words[choice][2]}
          </button>
        })}
      </div>
      <p role="status" className={answer !== undefined && answer !== correct ? 'trial-error' : undefined}>
        {answer !== undefined && (answer === correct ? 'Chính xác!' : `Chưa đúng. ${word[0]} nghĩa là “${word[2]}”.`)}
      </p>
    </>}
    <div className="trial-actions">
      {flash && <button className="icon-button" disabled={!index} onClick={() => go(index - 1)} aria-label="Thẻ trước"><ArrowLeft /></button>}
      <span>{index + 1} / {total}</span>{next}
    </div>
  </>
}
