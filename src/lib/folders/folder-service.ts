import { request } from '@/lib/api'
import type { Folder, FolderColor, FlashcardSet } from '@/types/database.types'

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

type FolderInput = Pick<Folder, 'name'> & { description?: string; color?: string }

export async function fetchUserFolders() {
  try {
    const data = await request<{ folders: Folder[]; missingTable: boolean }>('folders')
    return { ...data, error: null }
  } catch (error) {
    return { folders: [], missingTable: false, error }
  }
}

export function fetchFolder(id: string) {
  return request<{ folder: Folder; sets: FlashcardSet[] }>('folders/' + encodeURIComponent(id))
}

async function changeFolder(path: string, method: string, payload?: FolderInput) {
  try {
    const { folder } = await request<{ folder?: Folder }>(path, method, payload)
    return { folder, error: null }
  } catch (error) {
    return { folder: null, error: error instanceof Error ? error : new Error('Không thể cập nhật thư mục.') }
  }
}

export const createFolder = (data: FolderInput) => changeFolder('folders', 'POST', data)
export const updateFolder = (id: string, data: FolderInput) => changeFolder('folders/' + id, 'PATCH', data)
export const deleteFolder = (id: string) => changeFolder('folders/' + id, 'DELETE')
export const addSetToFolder = (id: string, setId: string) => changeFolder('folders/' + id + '/sets/' + setId, 'PUT')
export const removeSetFromFolder = (id: string, setId: string) => changeFolder('folders/' + id + '/sets/' + setId, 'DELETE')
