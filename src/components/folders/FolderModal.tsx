'use client'

import { useState, useEffect } from 'react'
import { Folder, FolderColor } from '@/types/database.types'
import { FOLDER_COLORS, getFolderColorStyle } from '@/lib/folders/folder-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Folder as FolderIcon, X, Loader2, AlertCircle, Check } from 'lucide-react'

interface FolderModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { name: string; description: string; color: FolderColor }) => Promise<string | null>
  initialFolder?: Folder | null
}

export default function FolderModal({
  isOpen,
  onClose,
  onSubmit,
  initialFolder = null,
}: FolderModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<FolderColor>('indigo')
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setName(initialFolder?.name || '')
      setDescription(initialFolder?.description || '')
      setColor((initialFolder?.color as FolderColor) || 'indigo')
      setErrorMsg(null)
    }
  }, [isOpen, initialFolder])

  if (!isOpen) return null

  const activeColorStyle = getFolderColorStyle(color)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập tên thư mục')
      return
    }

    setSaving(true)
    const err = await onSubmit({
      name: name.trim(),
      description: description.trim(),
      color,
    })
    setSaving(false)

    if (err) {
      setErrorMsg(err)
    } else {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80">
          <div className="flex items-center gap-3">
            <div className={`size-9 rounded-xl ${activeColorStyle.bg} ${activeColorStyle.text} flex items-center justify-center`}>
              <FolderIcon className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {initialFolder ? 'Chỉnh sửa thư mục' : 'Tạo thư mục mới'}
              </h2>
              <p className="text-xs text-muted-foreground">
                Gom nhóm các học phần theo môn học, chủ đề hoặc kỳ thi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">
              Tên thư mục <span className="text-destructive">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Tiếng Anh IELTS, HSK 3, Ôn thi cuối kỳ..."
              autoFocus
              maxLength={80}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">
              Mô tả <span className="text-xs font-normal text-muted-foreground">(tùy chọn)</span>
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú ngắn về các học phần trong thư mục này..."
              rows={3}
              maxLength={250}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Màu nhận diện</label>
            <div className="flex items-center gap-2.5">
              {FOLDER_COLORS.map((c) => {
                const selected = color === c.key
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    title={c.label}
                    className={`size-8 rounded-full ${c.swatch} flex items-center justify-center text-white transition transform ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110'
                        : 'opacity-75 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    {selected && <Check className="size-4 stroke-[3]" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={saving || !name.trim()}
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white gap-1.5"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {initialFolder ? 'Lưu thay đổi' : 'Tạo thư mục'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
