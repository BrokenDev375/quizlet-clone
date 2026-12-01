import { SupabaseClient } from '@supabase/supabase-js'
import { Folder, FolderColor } from '@/types/database.types'

export interface FolderColorStyle {
  key: FolderColor
  label: string
  bg: string
  text: string
  border: string
  badge: string
  swatch: string
}

export const FOLDER_COLORS: FolderColorStyle[] = [
  {
    key: 'indigo',
    label: 'Tím chàm',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'hover:border-indigo-500/50',
    badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
    swatch: 'bg-indigo-600',
  },
  {
    key: 'blue',
    label: 'Xanh dương',
    bg: 'bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'hover:border-blue-500/50',
    badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
    swatch: 'bg-blue-600',
  },
  {
    key: 'emerald',
    label: 'Xanh lá',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'hover:border-emerald-500/50',
    badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    swatch: 'bg-emerald-600',
  },
  {
    key: 'amber',
    label: 'Vàng cam',
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'hover:border-amber-500/50',
    badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    swatch: 'bg-amber-500',
  },
  {
    key: 'rose',
    label: 'Hồng đỏ',
    bg: 'bg-rose-500/10',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'hover:border-rose-500/50',
    badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
    swatch: 'bg-rose-600',
  },
  {
    key: 'purple',
    label: 'Tím',
    bg: 'bg-purple-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'hover:border-purple-500/50',
    badge: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20',
    swatch: 'bg-purple-600',
  },
]

export function getFolderColorStyle(color?: string | null): FolderColorStyle {
  return FOLDER_COLORS.find((c) => c.key === color) || FOLDER_COLORS[0]
}

export function isMissingFoldersTableError(error: any): boolean {
  if (!error) return false
  const code = String(error.code || '')
  const msg = String(error.message || '').toLowerCase()
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('relation "public.folders" does not exist') ||
    msg.includes('relation "folders" does not exist')
  )
}

export async function fetchUserFolders(
  supabase: SupabaseClient,
  userId: string
): Promise<{ folders: Folder[]; missingTable: boolean; error: any }> {
  const { data, error } = await supabase
    .from('folders')
    .select(`
      *,
      folder_sets (set_id)
    `)
    .eq('owner_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    if (isMissingFoldersTableError(error)) {
      return { folders: [], missingTable: true, error }
    }
    return { folders: [], missingTable: false, error }
  }

  const formatted: Folder[] = (data || []).map((f: any) => ({
    ...f,
    set_count: Array.isArray(f.folder_sets) ? f.folder_sets.length : 0,
  }))

  return { folders: formatted, missingTable: false, error: null }
}

export async function createFolder(
  supabase: SupabaseClient,
  userId: string,
  payload: { name: string; description?: string; color?: FolderColor | string }
): Promise<{ folder: Folder | null; error: any }> {
  const { data, error } = await supabase
    .from('folders')
    .insert({
      owner_id: userId,
      name: payload.name.trim(),
      description: payload.description?.trim() || null,
      color: payload.color || 'indigo',
    })
    .select()
    .single()

  if (error || !data) {
    return { folder: null, error }
  }

  return {
    folder: {
      ...data,
      folder_sets: [],
      set_count: 0,
    },
    error: null,
  }
}

export async function updateFolder(
  supabase: SupabaseClient,
  folderId: string,
  payload: { name: string; description?: string; color?: FolderColor | string }
): Promise<{ folder: Folder | null; error: any }> {
  const { data, error } = await supabase
    .from('folders')
    .update({
      name: payload.name.trim(),
      description: payload.description?.trim() || null,
      color: payload.color || 'indigo',
      updated_at: new Date().toISOString(),
    })
    .eq('id', folderId)
    .select()
    .single()

  if (error || !data) {
    return { folder: null, error }
  }

  return { folder: data, error: null }
}

export async function deleteFolder(
  supabase: SupabaseClient,
  folderId: string
): Promise<{ error: any }> {
  const { error } = await supabase.from('folders').delete().eq('id', folderId)
  return { error }
}

export async function addSetToFolder(
  supabase: SupabaseClient,
  folderId: string,
  setId: string
): Promise<{ error: any }> {
  const { error } = await supabase
    .from('folder_sets')
    .upsert({ folder_id: folderId, set_id: setId }, { onConflict: 'folder_id,set_id' })
  return { error }
}

export async function removeSetFromFolder(
  supabase: SupabaseClient,
  folderId: string,
  setId: string
): Promise<{ error: any }> {
  const { error } = await supabase
    .from('folder_sets')
    .delete()
    .eq('folder_id', folderId)
    .eq('set_id', setId)
  return { error }
}

export async function addMultipleSetsToFolder(
  supabase: SupabaseClient,
  folderId: string,
  setIds: string[]
): Promise<{ error: any }> {
  if (setIds.length === 0) return { error: null }
  const rows = setIds.map((set_id) => ({ folder_id: folderId, set_id }))
  const { error } = await supabase
    .from('folder_sets')
    .upsert(rows, { onConflict: 'folder_id,set_id' })
  return { error }
}
