import { BRAND } from '@/lib/brand'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('zhenda-mark size-9 shrink-0', className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" />
      <path d={BRAND.markPath} />
    </svg>
  )
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark className={compact ? 'size-8' : 'size-10'} />
      <span className={cn('zhenda-brand-text font-black leading-none tracking-[-0.045em]', compact ? 'text-xl' : 'text-[1.7rem]')}>
        {BRAND.name}
      </span>
    </span>
  )
}
