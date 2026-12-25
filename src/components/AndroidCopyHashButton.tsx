'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function AndroidCopyHashButton({ value }: { value: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
      window.setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="download-copy-row">
      <button type="button" className="z-button outline download-copy-btn" onClick={handleCopy}>
        {status === 'copied' ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}
        <span>{status === 'copied' ? 'Đã sao chép SHA-256' : 'Sao chép SHA-256'}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'copied'
          ? 'Đã sao chép mã SHA-256 vào bộ nhớ tạm.'
          : status === 'failed'
            ? 'Không thể tự sao chép, vui lòng bôi đen mã SHA-256.'
            : ''}
      </span>
    </div>
  )
}
