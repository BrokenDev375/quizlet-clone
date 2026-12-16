import 'server-only'
import { z } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import { result } from './http'
import { summary } from './sets'

export const folderInput = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().nullish(),
  color: z.enum(['indigo', 'blue', 'emerald', 'amber', 'rose', 'purple']).default('indigo'),
})

export async function listFolders(db: SupabaseClient, userId: string) {
  const response = await db.from('folders').select('*, folder_sets(set_id)')
    .eq('owner_id', userId).order('created_at', { ascending: false })
  if (['42P01', 'PGRST205'].includes(response.error?.code ?? '')) {
    return { folders: [], missingTable: true }
  }
  const folders = result(response).map(f => ({ ...f, set_count: f.folder_sets.length }))
  return { folders, missingTable: false }
}

export async function folderDetail(db: SupabaseClient, userId: string, folderId: string) {
  const folder = result(await db.from('folders').select('*').eq('id', folderId)
    .eq('owner_id', userId).maybeSingle())
  const links = result(await db.from('folder_sets').select('sets(*,cards(count))')
    .eq('folder_id', folderId).order('added_at', { ascending: false }))
  return { folder, sets: links.flatMap(link => link.sets ?? []).map(summary) }
}
