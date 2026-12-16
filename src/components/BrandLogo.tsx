import { BRAND } from '@/lib/brand'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('yuban-mark size-9 shrink-0', className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" />
      <path d="M11 10v7l9 7 9-7v-7M20 24v8M14 12l6 5 6-5" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BrandLogo({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', inverse && 'yuban-logo-inverse')}>
      <BrandMark className={compact ? 'size-7' : 'size-9'} />
      <span className={cn('yuban-brand-text flex flex-col font-black leading-none tracking-tight', compact ? 'text-lg' : 'text-xl')}>
        {BRAND.shortName}
        <span className="mt-1 text-[9px] font-medium tracking-[0.12em] opacity-90">{BRAND.productLine}</span>
      </span>
    </span>
  )
}
