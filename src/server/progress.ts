import 'server-only'
import { z } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ApiError, id, result } from './http'

const count = z.int().min(0).max(2147483647)
export const sessionInput = z.object({
  last_mode: z.enum(['flashcard', 'learn', 'grammar', 'dictation', 'speak', 'match', 'test', 'translate', 'reading', 'dialogue']),
  last_card_index: count,
  last_batch_index: count.default(0),
})

export const syncInput = z.object({
  setId: id,
  progress: z.array(z.object({
    card_id: id,
    status: z.enum(['new', 'learning', 'mastered']),
    correct_count: count,
    incorrect_count: count,
  })).min(1).max(100),
})

export async function readProgress(db: SupabaseClient, userId: string, setId: string) {
  const rows = []
  for (let offset = 0; ; offset += 1000) {
    const page = result(await db.from('study_progress')
      .select('card_id,status,correct_count,incorrect_count,last_reviewed,cards!inner(set_id)')
      .eq('user_id', userId).eq('cards.set_id', setId).order('card_id').range(offset, offset + 999))
    for (const row of page) {
      const { card_id, status, correct_count, incorrect_count, last_reviewed } = row
      rows.push({ card_id, status, correct_count, incorrect_count, last_reviewed })
    }
    if (page.length < 1000) return rows
  }
}

export async function syncProgress(db: SupabaseClient, userId: string, input: z.infer<typeof syncInput>) {
  const ids = input.progress.map(p => p.card_id)
  const visible = result(await db.from('cards').select('id').eq('set_id', input.setId).in('id', ids))
  if (visible.length !== ids.length) throw new ApiError(400, 'Thẻ bị trùng hoặc không thuộc học phần.')
  const last_reviewed = new Date().toISOString()
  const rows = input.progress.map(p => ({ ...p, user_id: userId, last_reviewed }))
  const { error } = await db.from('study_progress').upsert(rows, { onConflict: 'user_id,card_id' })
  if (error) throw error
  return { synced: rows.length }
}
