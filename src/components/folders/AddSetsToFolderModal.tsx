'use client'

import { useState, useMemo } from 'react'
import { FlashcardSet } from '@/types/database.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Plus, Check, X, Layers, Loader2 } from 'lucide-react'

interface AddSetsToFolderModalProps {
  isOpen: boolean
  onClose: () => void
  folderName: string
  allUserSets: FlashcardSet[]
  existingSetIds: Set<string>
  onToggleSet: (setId: string, currentlyInFolder: boolean) => Promise<void>
}

export default function AddSetsToFolderModal({
  isOpen,
  onClose,
  folderName,
  allUserSets,
  existingSetIds,
  onToggleSet,
}: AddSetsToFolderModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const filteredSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return allUserSets
    return allUserSets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q))
    )
  }, [allUserSets, searchQuery])

  if (!isOpen) return null

  const handleToggle = async (setId: string) => {
    setBusyId(setId)
    await onToggleSet(setId, existingSetIds.has(setId))
    setBusyId(null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight">Thêm học phần vào thư mục</h2>
            <p className="text-xs text-muted-foreground truncate">Thư mục: {folderName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pt-4 pb-2">
          <div className="relative">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm học phần của bạn..."
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Sets List */}
        <div className="p-5 pt-2 space-y-2 overflow-y-auto flex-1">
          {filteredSets.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground border border-dashed border-border rounded-xl">
              {allUserSets.length === 0
                ? 'Bạn chưa tạo học phần nào.'
                : 'Không tìm thấy học phần phù hợp.'}
            </div>
          ) : (
            filteredSets.map((s) => {
              const inFolder = existingSetIds.has(s.id)
              const isBusy = busyId === s.id

              return (
                <div
                  key={s.id}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                    inFolder
                      ? 'border-indigo-500/50 bg-indigo-500/5'
                      : 'border-border/80 hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                      <Layers className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{s.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.card_count || 0} thẻ • {new Date(s.created_at).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={inFolder ? 'secondary' : 'outline'}
                    disabled={isBusy}
                    onClick={() => handleToggle(s.id)}
                    className={`shrink-0 gap-1 text-xs ${
                      inFolder
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        : 'hover:border-indigo-500 hover:text-indigo-600'
                    }`}
                  >
                    {isBusy ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : inFolder ? (
                      <>
                        <Check className="size-3.5" /> Đã thêm
                      </>
                    ) : (
                      <>
                        <Plus className="size-3.5" /> Thêm
                      </>
                    )}
                  </Button>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-border/80 flex items-center justify-between bg-muted/20">
          <span className="text-xs text-muted-foreground">
            Đã chọn <span className="font-bold text-foreground">{existingSetIds.size}</span> học phần
          </span>
          <Button size="sm" onClick={onClose} className="bg-indigo-600 hover:bg-indigo-700 text-white">
            Hoàn tất
          </Button>
        </div>
      </div>
    </div>
  )
}
