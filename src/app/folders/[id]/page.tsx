'use client'

import { useState, useEffect, useMemo, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { FlashcardSet, Folder, FolderColor } from '@/types/database.types'
import {
  updateFolder,
  deleteFolder,
  addSetToFolder,
  removeSetFromFolder,
  getFolderColorStyle,
} from '@/lib/folders/folder-service'
import FolderModal from '@/components/folders/FolderModal'
import AddSetsToFolderModal from '@/components/folders/AddSetsToFolderModal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  ArrowLeft,
  Folder as FolderIcon,
  Plus,
  Edit3,
  Trash2,
  Globe,
  Lock,
  ArrowRight,
  Search,
  Layers,
  BookOpen,
  X,
  FolderPlus,
} from 'lucide-react'

export default function FolderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const folderId = resolvedParams.id

  const [folder, setFolder] = useState<Folder | null>(null)
  const [folderSets, setFolderSets] = useState<FlashcardSet[]>([])
  const [allUserSets, setAllUserSets] = useState<FlashcardSet[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [addSetsModalOpen, setAddSetsModalOpen] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function loadFolderData() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/login?next=/folders/${folderId}`)
        return
      }

      // 1. Fetch folder info
      const { data: folderData, error: folderError } = await supabase
        .from('folders')
        .select('*')
        .eq('id', folderId)
        .eq('owner_id', user.id)
        .single()

      if (folderError || !folderData) {
        setLoading(false)
        return
      }

      setFolder(folderData)

      // 2. Fetch sets inside this folder & all user sets in parallel
      const [folderSetsRes, userSetsRes] = await Promise.all([
        supabase
          .from('folder_sets')
          .select(`
            added_at,
            sets (
              *,
              cards (count)
            )
          `)
          .eq('folder_id', folderId)
          .order('added_at', { ascending: false }),
        supabase
          .from('sets')
          .select(`
            *,
            cards (count)
          `)
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false }),
      ])

      if (folderSetsRes.data) {
        const formattedInFolder: FlashcardSet[] = folderSetsRes.data
          .map((row: any) => row.sets)
          .filter(Boolean)
          .map((s: any) => ({
            ...s,
            card_count: s.cards?.[0]?.count ?? (Array.isArray(s.cards) ? s.cards.length : 0),
          }))
        setFolderSets(formattedInFolder)
      }

      if (userSetsRes.data) {
        const formattedAll: FlashcardSet[] = userSetsRes.data.map((s: any) => ({
          ...s,
          card_count: s.cards?.[0]?.count ?? (Array.isArray(s.cards) ? s.cards.length : 0),
        }))
        setAllUserSets(formattedAll)
      }

      setLoading(false)
    }

    loadFolderData()
  }, [folderId])

  const existingSetIds = useMemo(
    () => new Set(folderSets.map((s) => s.id)),
    [folderSets]
  )

  const filteredSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return folderSets
    return folderSets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q))
    )
  }, [folderSets, searchQuery])

  const totalCards = useMemo(
    () => folderSets.reduce((sum, s) => sum + (s.card_count || 0), 0),
    [folderSets]
  )

  const handleUpdateFolder = async (data: {
    name: string
    description: string
    color: FolderColor
  }): Promise<string | null> => {
    if (!folder) return 'Không tìm thấy thư mục.'
    const { folder: updated, error } = await updateFolder(supabase, folder.id, data)
    if (error || !updated) {
      return error?.message || 'Không thể cập nhật thư mục.'
    }
    setFolder(updated)
    return null
  }

  const handleDeleteFolder = async () => {
    if (!folder) return
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa thư mục "${folder.name}"?\n\nLưu ý: Các học phần bên trong thư mục sẽ KHÔNG bị xóa và vẫn còn trong thư viện của bạn.`
    )
    if (!confirmed) return

    const { error } = await deleteFolder(supabase, folder.id)
    if (!error) {
      router.push('/dashboard')
    }
  }

  const handleToggleSetInFolder = async (setId: string, currentlyInFolder: boolean) => {
    if (!folder) return

    if (currentlyInFolder) {
      const { error } = await removeSetFromFolder(supabase, folder.id, setId)
      if (!error) {
        setFolderSets((prev) => prev.filter((s) => s.id !== setId))
      }
    } else {
      const { error } = await addSetToFolder(supabase, folder.id, setId)
      if (!error) {
        const addedSet = allUserSets.find((s) => s.id === setId)
        if (addedSet) {
          setFolderSets((prev) => [addedSet, ...prev.filter((s) => s.id !== setId)])
        }
      }
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="inline-block size-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Đang tải thư mục...</p>
      </div>
    )
  }

  if (!folder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Không tìm thấy thư mục</h2>
        <p className="text-muted-foreground text-sm">
          Thư mục này không tồn tại hoặc bạn không có quyền truy cập.
        </p>
        <Link href="/dashboard">
          <Button>Quay về Thư viện của tôi</Button>
        </Link>
      </div>
    )
  }

  const colorStyle = getFolderColorStyle(folder.color)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Header */}
      <div className="space-y-4 border-b border-border/80 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="size-4" />
          Quay về Thư viện của tôi
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`size-14 rounded-2xl ${colorStyle.bg} ${colorStyle.text} flex items-center justify-center shrink-0`}
            >
              <FolderIcon className="size-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{folder.name}</h1>
              {folder.description && (
                <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                  {folder.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-2.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Layers className="size-3.5" /> {folderSets.length} học phần
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <BookOpen className="size-3.5" /> {totalCards} thẻ từ vựng
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              onClick={() => setAddSetsModalOpen(true)}
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white gap-1.5"
            >
              <FolderPlus className="size-4" /> Thêm học phần
            </Button>

            <Link href={`/sets/new?folderId=${folder.id}`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Plus className="size-4" /> Tạo mới
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(true)}
              className="gap-1.5"
            >
              <Edit3 className="size-4" /> Sửa
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteFolder}
              title="Xóa thư mục"
              className="text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Search within folder */}
      {folderSets.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight">
            Học phần trong thư mục ({filteredSets.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm trong thư mục này..."
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>
      )}

      {/* Sets Grid */}
      {folderSets.length === 0 ? (
        <Card className="border-dashed border-2 p-12 text-center bg-card/40">
          <CardContent className="space-y-4">
            <div
              className={`size-16 rounded-full ${colorStyle.bg} ${colorStyle.text} flex items-center justify-center mx-auto`}
            >
              <FolderPlus className="size-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Thư mục này chưa có học phần nào</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                Hãy thêm các học phần có sẵn từ thư viện của bạn hoặc tạo một học phần mới ngay trong thư mục này.
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2 flex-wrap">
              <Button
                onClick={() => setAddSetsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
              >
                <FolderPlus className="size-4" /> Thêm học phần có sẵn
              </Button>
              <Link href={`/sets/new?folderId=${folder.id}`}>
                <Button variant="outline" className="gap-1.5">
                  <Plus className="size-4" /> Tạo học phần mới
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : filteredSets.length === 0 ? (
        <Card className="border-dashed border p-10 text-center bg-card/30">
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Không tìm thấy học phần nào khớp với từ khóa &ldquo;{searchQuery}&rdquo;.
            </p>
            <Button variant="outline" size="sm" onClick={() => setSearchQuery('')}>
              Xóa bộ lọc
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSets.map((s) => (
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
                    {s.is_public ? (
                      <span title="Công khai">
                        <Globe className="size-3.5 text-muted-foreground" />
                      </span>
                    ) : (
                      <span title="Riêng tư">
                        <Lock className="size-3.5 text-amber-500" />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleSetInFolder(s.id, true)}
                      title="Gỡ khỏi thư mục này"
                      className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                    >
                      <X className="size-3.5" />
                    </button>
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
          ))}
        </div>
      )}

      {/* Edit Folder Modal */}
      <FolderModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleUpdateFolder}
        initialFolder={folder}
      />

      {/* Add Sets to Folder Modal */}
      <AddSetsToFolderModal
        isOpen={addSetsModalOpen}
        onClose={() => setAddSetsModalOpen(false)}
        folderName={folder.name}
        allUserSets={allUserSets}
        existingSetIds={existingSetIds}
        onToggleSet={handleToggleSetInFolder}
      />
    </div>
  )
}
