'use client'

import { useState, useEffect } from 'react'
import { Folder } from '@/types/database.types'
import {
  fetchUserFolders,
  createFolder,
  addSetToFolder,
  removeSetFromFolder,
  getFolderColorStyle,
} from '@/lib/folders/folder-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Folder as FolderIcon,
  FolderPlus,
  Check,
  X,
  Plus,
  Loader2,
  AlertCircle,
} from 'lucide-react'

interface AddToFolderModalProps {
  isOpen: boolean
  onClose: () => void
  setId: string
  setTitle: string
  userId: string
  onChanged?: () => void
}

export default function AddToFolderModal(props: AddToFolderModalProps) {
  if (!props.isOpen) return null
  return <AddToFolderModalContent key={props.userId + props.setId} {...props} />
}

function AddToFolderModalContent({
  onClose,
  setId,
  setTitle,
  userId,
  onChanged,
}: AddToFolderModalProps) {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [creating, setCreating] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [missingTable, setMissingTable] = useState(false)

  const loadFolders = async () => {
    setLoading(true)
    setErrorMsg(null)
    const { folders: data, missingTable: isMissing, error } = await fetchUserFolders()
    if (isMissing) {
      setMissingTable(true)
    } else if (error) {
      setErrorMsg('Không thể tải danh sách thư mục.')
    } else {
      setFolders(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    let active = true
    fetchUserFolders().then(({ folders: data, missingTable: missing, error }) => {
      if (!active) return
      setMissingTable(missing)
      setFolders(data)
      setErrorMsg(error ? 'Không thể tải danh sách thư mục.' : null)
    }).catch(() => {
      if (active) setErrorMsg('Không thể tải danh sách thư mục.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [userId, setId])


  const isSetInFolder = (folder: Folder) =>
    (folder.folder_sets || []).some((fs) => fs.set_id === setId)

  const handleToggleFolder = async (folder: Folder) => {
    setTogglingId(folder.id)
    setErrorMsg(null)
    const currentlyIn = isSetInFolder(folder)

    const { error } = currentlyIn
      ? await removeSetFromFolder(folder.id, setId)
      : await addSetToFolder(folder.id, setId)

    if (error) {
      setErrorMsg('Không thể cập nhật thư mục. Vui lòng thử lại.')
    } else {
      setFolders((prev) =>
        prev.map((f) => {
          if (f.id !== folder.id) return f
          const nextSets = currentlyIn
            ? (f.folder_sets || []).filter((fs) => fs.set_id !== setId)
            : [...(f.folder_sets || []), { set_id: setId }]
          return {
            ...f,
            folder_sets: nextSets,
            set_count: nextSets.length,
          }
        })
      )
      onChanged?.()
    }
    setTogglingId(null)
  }

  const handleQuickCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim()) return

    setCreating(true)
    setErrorMsg(null)
    const { folder, error } = await createFolder({
      name: newFolderName.trim(),
      color: 'indigo',
    })

    if (error || !folder) {
      setErrorMsg('Không thể tạo thư mục mới.')
      setCreating(false)
      return
    }

    // Automatically add current set to the newly created folder
    const linked = await addSetToFolder(folder.id, setId)
    if (linked.error) {
      setCreating(false)
      await loadFolders()
      setErrorMsg('Đã tạo thư mục nhưng chưa thêm được học phần.')
      return
    }
    const updatedFolder: Folder = {
      ...folder,
      folder_sets: [{ set_id: setId }],
      set_count: 1,
    }

    setFolders((prev) => [updatedFolder, ...prev])
    setNewFolderName('')
    setCreating(false)
    onChanged?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0">
              <FolderPlus className="size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight">Lưu vào thư mục</h2>
              <p className="text-xs text-muted-foreground truncate">{setTitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {missingTable ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs space-y-1.5">
              <p className="font-bold">Chưa khởi tạo bảng thư mục trên Supabase</p>
              <p>
                Vui lòng chạy file <code className="font-mono font-semibold">supabase/folders_migration.sql</code> trong Supabase SQL Editor để kích hoạt tính năng thư mục.
              </p>
            </div>
          ) : (
            <>
              {errorMsg && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Quick create folder */}
              <form onSubmit={handleQuickCreateFolder} className="flex items-center gap-2">
                <Input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Tạo nhanh thư mục mới..."
                  className="text-sm h-9"
                  maxLength={80}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={creating || !newFolderName.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 h-9 gap-1"
                >
                  {creating ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                  Tạo & Thêm
                </Button>
              </form>

              {/* Folder list */}
              {loading ? (
                <div className="py-10 text-center">
                  <Loader2 className="size-6 animate-spin mx-auto text-indigo-600" />
                  <p className="text-xs text-muted-foreground mt-2">Đang tải thư mục...</p>
                </div>
              ) : folders.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground border border-dashed border-border rounded-xl">
                  Bạn chưa có thư mục nào. Hãy nhập tên ở trên để tạo thư mục đầu tiên!
                </div>
              ) : (
                <div className="space-y-2">
                  {folders.map((folder) => {
                    const checked = isSetInFolder(folder)
                    const colorStyle = getFolderColorStyle(folder.color)
                    const isBusy = togglingId === folder.id

                    return (
                      <button
                        key={folder.id}
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleFolder(folder)}
                        className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border transition text-left ${
                          checked
                            ? 'border-indigo-500/60 bg-indigo-500/5'
                            : 'border-border/80 hover:border-border hover:bg-muted/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`size-9 rounded-lg ${colorStyle.bg} ${colorStyle.text} flex items-center justify-center shrink-0`}>
                            <FolderIcon className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {folder.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {folder.set_count || 0} học phần
                            </p>
                          </div>
                        </div>

                        <div
                          className={`size-5 rounded-md flex items-center justify-center border transition shrink-0 ${
                            checked
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-border bg-background'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : checked ? (
                            <Check className="size-3.5 stroke-[3]" />
                          ) : null}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-border/80 flex justify-end bg-muted/20">
          <Button size="sm" variant="outline" onClick={onClose}>
            Xong
          </Button>
        </div>
      </div>
    </div>
  )
}
