'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FlashcardSet, Folder, FolderColor } from '@/types/database.types'
import {
  fetchUserFolders,
  createFolder,
  updateFolder,
  deleteFolder,
  getFolderColorStyle,
} from '@/lib/folders/folder-service'
import FolderModal from '@/components/folders/FolderModal'
import AddToFolderModal from '@/components/folders/AddToFolderModal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Plus,
  BookOpen,
  Layers,
  Globe,
  Lock,
  ArrowRight,
  Folder as FolderIcon,
  FolderPlus,
  Compass,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react'

type SetFilter = 'all' | 'uncategorized' | string

export default function DashboardPage() {
  const [sets, setSets] = useState<FlashcardSet[]>([])
  const [folders, setFolders] = useState<Folder[]>([])
  const [missingFoldersTable, setMissingFoldersTable] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<SetFilter>('all')

  // Modals
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null)
  const [assignSetTarget, setAssignSetTarget] = useState<FlashcardSet | null>(null)

  const router = useRouter()
  const supabase = createClient()

  const loadFolders = useCallback(
    async (userId: string) => {
      const { folders: folderData, missingTable } = await fetchUserFolders(supabase, userId)
      setMissingFoldersTable(missingTable)
      setFolders(folderData)
    },
    [supabase]
  )

  useEffect(() => {
    async function loadUserData() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?next=/dashboard')
        return
      }
      setUser(user)

      // Fetch user sets and folders in parallel
      const [setsResult] = await Promise.all([
        supabase
          .from('sets')
          .select(`
            *,
            cards (count)
          `)
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false }),
        loadFolders(user.id),
      ])

      if (setsResult.data) {
        const formatted = setsResult.data.map((s: any) => ({
          ...s,
          card_count: s.cards?.[0]?.count ?? (Array.isArray(s.cards) ? s.cards.length : 0),
        }))
        setSets(formatted)
      }

      setLoading(false)
    }

    loadUserData()
  }, [])

  // Map setId -> list of folders containing it
  const foldersBySetId = useMemo(() => {
    const map = new Map<string, Folder[]>()
    for (const folder of folders) {
      for (const fs of folder.folder_sets || []) {
        const existing = map.get(fs.set_id) || []
        existing.push(folder)
        map.set(fs.set_id, existing)
      }
    }
    return map
  }, [folders])

  const uncategorizedCount = useMemo(
    () => sets.filter((s) => !(foldersBySetId.get(s.id)?.length)).length,
    [sets, foldersBySetId]
  )

  const filteredSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sets.filter((s) => {
      // Filter by tab/folder
      if (activeFilter === 'uncategorized') {
        if ((foldersBySetId.get(s.id)?.length || 0) > 0) return false
      } else if (activeFilter !== 'all') {
        const belongs = (foldersBySetId.get(s.id) || []).some((f) => f.id === activeFilter)
        if (!belongs) return false
      }

      // Filter by search query
      if (q) {
        const matchTitle = s.title.toLowerCase().includes(q)
        const matchDesc = s.description?.toLowerCase().includes(q)
        const matchFolder = (foldersBySetId.get(s.id) || []).some((f) =>
          f.name.toLowerCase().includes(q)
        )
        return matchTitle || matchDesc || matchFolder
      }

      return true
    })
  }, [sets, activeFilter, searchQuery, foldersBySetId])

  const handleSaveFolder = async (data: {
    name: string
    description: string
    color: FolderColor
  }): Promise<string | null> => {
    if (!user) return 'Vui lòng đăng nhập lại.'

    if (editingFolder) {
      const { folder, error } = await updateFolder(supabase, editingFolder.id, data)
      if (error || !folder) {
        return error?.message || 'Không thể cập nhật thư mục.'
      }
      setFolders((prev) =>
        prev.map((f) => (f.id === editingFolder.id ? { ...f, ...folder } : f))
      )
      return null
    } else {
      const { folder, error } = await createFolder(supabase, user.id, data)
      if (error || !folder) {
        return error?.message || 'Không thể tạo thư mục mới.'
      }
      setFolders((prev) => [folder, ...prev])
      return null
    }
  }

  const handleDeleteFolder = async (e: React.MouseEvent, folder: Folder) => {
    e.preventDefault()
    e.stopPropagation()

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa thư mục "${folder.name}"?\n\nLưu ý: Các học phần bên trong thư mục sẽ KHÔNG bị xóa và vẫn còn trong thư viện của bạn.`
    )
    if (!confirmed) return

    const { error } = await deleteFolder(supabase, folder.id)
    if (!error) {
      setFolders((prev) => prev.filter((f) => f.id !== folder.id))
      if (activeFilter === folder.id) {
        setActiveFilter('all')
      }
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="inline-block size-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Đang tải thư viện của bạn...</p>
      </div>
    )
  }

  const totalCards = sets.reduce((acc, curr) => acc + (curr.card_count || 0), 0)
  const publicSetsCount = sets.filter((s) => s.is_public).length

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Thư viện của tôi</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sắp xếp học phần vào các thư mục để quản lý gọn gàng và ôn tập hiệu quả
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {!missingFoldersTable && (
            <Button
              variant="outline"
              onClick={() => {
                setEditingFolder(null)
                setFolderModalOpen(true)
              }}
              className="gap-2 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10"
            >
              <FolderPlus className="size-4" />
              Tạo thư mục
            </Button>
          )}

          <Link href="/sets/new">
            <Button className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-medium gap-2 shadow-md shadow-indigo-500/20">
              <Plus className="size-4" />
              Tạo học phần mới
            </Button>
          </Link>
        </div>
      </div>

      {/* Missing migration warning */}
      {missingFoldersTable && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-sm">
          <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-800 dark:text-amber-300">
              Tính năng Thư mục cần cập nhật cơ sở dữ liệu Supabase
            </p>
            <p className="text-xs text-amber-700/90 dark:text-amber-300/80">
              Hãy mở Supabase SQL Editor và chạy file{' '}
              <code className="px-1.5 py-0.5 rounded bg-amber-500/20 font-mono font-semibold">
                supabase/folders_migration.sql
              </code>{' '}
              sau đó tải lại trang để bắt đầu tạo thư mục.
            </p>
          </div>
        </div>
      )}

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/80 bg-card/60">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0">
              <Layers className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-black">{sets.length}</p>
              <p className="text-xs text-muted-foreground">Học phần</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/60">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
              <FolderIcon className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-black">{folders.length}</p>
              <p className="text-xs text-muted-foreground">Thư mục</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/60">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <BookOpen className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-black">{totalCards}</p>
              <p className="text-xs text-muted-foreground">Tổng số thẻ</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/60">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Globe className="size-5" />
            </div>
            <div>
              <p className="text-2xl font-black">{publicSetsCount}</p>
              <p className="text-xs text-muted-foreground">Công khai</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Folders Section */}
      {!missingFoldersTable && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <FolderOpen className="size-5 text-indigo-600" />
              Thư mục của tôi
              <span className="text-sm font-normal text-muted-foreground">({folders.length})</span>
            </h2>
            {folders.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingFolder(null)
                  setFolderModalOpen(true)
                }}
                className="text-xs text-indigo-600 hover:text-indigo-700 gap-1"
              >
                <Plus className="size-3.5" /> Thêm thư mục
              </Button>
            )}
          </div>

          {folders.length === 0 ? (
            <Card className="border-dashed border-2 bg-card/30">
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="size-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0">
                    <FolderPlus className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base">
                      Chưa có thư mục nào để gom tài liệu
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Tạo thư mục theo môn học hoặc chủ đề (VD: Tiếng Anh, HSK, Ôn thi...) để tìm tài liệu nhanh hơn.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingFolder(null)
                    setFolderModalOpen(true)
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5 shrink-0"
                >
                  <FolderPlus className="size-4" /> Tạo thư mục đầu tiên
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {folders.map((folder) => {
                const colorStyle = getFolderColorStyle(folder.color)
                return (
                  <Link key={folder.id} href={`/folders/${folder.id}`} className="group block">
                    <Card
                      className={`border-border/80 bg-card ${colorStyle.border} hover:shadow-md transition duration-200 h-full`}
                    >
                      <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`size-10 rounded-xl ${colorStyle.bg} ${colorStyle.text} flex items-center justify-center shrink-0`}
                            >
                              <FolderIcon className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-bold text-base text-foreground group-hover:text-indigo-600 transition truncate">
                                {folder.name}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {folder.set_count || 0} học phần
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition shrink-0">
                            <button
                              type="button"
                              title="Chỉnh sửa thư mục"
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                setEditingFolder(folder)
                                setFolderModalOpen(true)
                              }}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
                            >
                              <Edit3 className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Xóa thư mục"
                              onClick={(e) => handleDeleteFolder(e, folder)}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </div>

                        {folder.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {folder.description}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Sets List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">
            Danh sách học phần{' '}
            <span className="text-sm font-normal text-muted-foreground">
              ({filteredSets.length})
            </span>
          </h2>

          {/* Search sets */}
          {sets.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm học phần..."
                className="pl-9 h-9 text-sm"
              />
            </div>
          )}
        </div>

        {/* Filter pills */}
        {sets.length > 0 && !missingFoldersTable && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                activeFilter === 'all'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
              }`}
            >
              Tất cả ({sets.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('uncategorized')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                activeFilter === 'uncategorized'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
              }`}
            >
              Chưa phân loại ({uncategorizedCount})
            </button>

            {folders.map((folder) => {
              const isSelected = activeFilter === folder.id
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setActiveFilter(folder.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
                  }`}
                >
                  <FolderIcon className="size-3" />
                  <span className="max-w-[140px] truncate">{folder.name}</span>
                  <span className="opacity-75">({folder.set_count || 0})</span>
                </button>
              )
            })}
          </div>
        )}

        {sets.length === 0 ? (
          <Card className="border-dashed border-2 p-12 text-center bg-card/40">
            <CardContent className="space-y-4">
              <div className="size-16 rounded-full bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
                <FolderPlus className="size-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Chưa có học phần nào</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                  Bạn chưa tạo bộ flashcard nào. Hãy bắt đầu tạo học phần đầu tiên để ôn thi và ghi nhớ hiệu quả!
                </p>
              </div>
              <div className="flex justify-center gap-3 pt-2">
                <Link href="/sets/new">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5">
                    <Plus className="size-4" /> Tạo ngay
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button variant="outline" className="gap-1.5">
                    <Compass className="size-4" /> Khám phá học phần mẫu
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : filteredSets.length === 0 ? (
          <Card className="border-dashed border p-10 text-center bg-card/30">
            <CardContent className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground">
                {activeFilter === 'uncategorized'
                  ? 'Tuyệt vời! Tất cả học phần của bạn đã được phân loại vào thư mục.'
                  : 'Không có học phần nào khớp với bộ lọc hiện tại.'}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveFilter('all')
                  setSearchQuery('')
                }}
              >
                Xem tất cả học phần
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSets.map((s) => {
              const setFolders = foldersBySetId.get(s.id) || []
              return (
                <Card
                  key={s.id}
                  className="border-border/80 bg-card hover:border-indigo-500/50 hover:shadow-md transition duration-200 h-full flex flex-col justify-between group"
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                        {s.card_count} thẻ
                      </span>

                      <div className="flex items-center gap-1.5">
                        {!missingFoldersTable && (
                          <button
                            type="button"
                            onClick={() => setAssignSetTarget(s)}
                            title="Thêm / chuyển thư mục"
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-indigo-600 hover:bg-indigo-500/10 transition"
                          >
                            <FolderPlus className="size-4" />
                          </button>
                        )}
                        {s.is_public ? (
                          <span title="Công khai">
                            <Globe className="size-3.5 text-muted-foreground" />
                          </span>
                        ) : (
                          <span title="Riêng tư">
                            <Lock className="size-3.5 text-amber-500" />
                          </span>
                        )}
                      </div>
                    </div>

                    <Link href={`/sets/${s.id}`} className="block">
                      <h3 className="font-bold text-base text-foreground group-hover:text-indigo-600 transition line-clamp-1">
                        {s.title}
                      </h3>
                      {s.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {s.description}
                        </p>
                      )}
                    </Link>

                    {/* Folder badges */}
                    {setFolders.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {setFolders.slice(0, 3).map((folder) => {
                          const colorStyle = getFolderColorStyle(folder.color)
                          return (
                            <Link
                              key={folder.id}
                              href={`/folders/${folder.id}`}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${colorStyle.badge} hover:opacity-80 transition`}
                            >
                              <FolderIcon className="size-2.5" />
                              <span className="max-w-[110px] truncate">{folder.name}</span>
                            </Link>
                          )
                        })}
                        {setFolders.length > 3 && (
                          <span className="text-[11px] text-muted-foreground">
                            +{setFolders.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </CardContent>

                  <Link
                    href={`/sets/${s.id}`}
                    className="px-5 py-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground hover:bg-muted/20 transition"
                  >
                    <span>{new Date(s.created_at).toLocaleDateString('vi-VN')}</span>
                    <span className="text-indigo-600 font-medium group-hover:translate-x-1 transition flex items-center gap-1">
                      Học ngay <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Folder Modal */}
      <FolderModal
        isOpen={folderModalOpen}
        onClose={() => {
          setFolderModalOpen(false)
          setEditingFolder(null)
        }}
        onSubmit={handleSaveFolder}
        initialFolder={editingFolder}
      />

      {/* Assign Set to Folders Modal */}
      {assignSetTarget && user && (
        <AddToFolderModal
          isOpen={!!assignSetTarget}
          onClose={() => setAssignSetTarget(null)}
          setId={assignSetTarget.id}
          setTitle={assignSetTarget.title}
          userId={user.id}
          onChanged={() => loadFolders(user.id)}
        />
      )}
    </div>
  )
}
