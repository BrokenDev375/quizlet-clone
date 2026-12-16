import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { unpackCardContent, packCardDefinition } from '@/lib/quiz/card-serialization'
import type { Card } from '@/types/database.types'
import { ApiError, id, result } from './http'

const cardInput = z.object({
  id: id.optional(),
  term: z.string().trim().min(1),
  definition: z.string().trim().min(1),
  phonetic: z.string().trim().nullish(),
  example_sentence: z.string().trim().nullish(),
  image_url: z.string().nullish(),
})
const metadata = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().nullish(),
  is_public: z.boolean(),
  cards: z.array(cardInput).min(2),
})
export const newSet = metadata.extend({ folderIds: z.array(id).max(100).default([]) })
export const patchSet = metadata.partial().extend({ version: z.iso.datetime({ offset: true }).optional() })
  .refine(value => Object.keys(value).some(key => key !== 'version'))

export function summary<T extends { cards: { count: number }[] }>({ cards, ...set }: T) {
  return { ...set, card_count: cards[0]?.count ?? 0 }
}

export async function listSets(db: SupabaseClient, owner?: string, publicOnly = false, q = '') {
  let query = db.from('sets').select('*, cards(count)').order('created_at', { ascending: false })
  if (owner) query = query.eq('owner_id', owner)
  if (publicOnly) query = query.eq('is_public', true)
  if (q.trim()) query = query.ilike('title', '%' + q.trim() + '%')
  return result(await query).map(summary)
}

export async function getSet(db: SupabaseClient, setId: string) {
  return result(await db.from('sets').select('*, profiles:owner_id(id,username,full_name,avatar_url)')
    .eq('id', setId).maybeSingle())
}

export async function getCards(db: SupabaseClient, setId: string) {
  const cards: Card[] = []
  for (let offset = 0; ; offset += 1000) {
    const rows = result(await db.from('cards').select('*').eq('set_id', setId)
      .order('position').order('id').range(offset, offset + 999))
    cards.push(...rows)
    if (rows.length < 1000) break
  }
  return cards.map(unpackCardContent)
}

type CardInput = z.infer<typeof cardInput>

async function saveCards(db: SupabaseClient, setId: string, cards: CardInput[]) {
  const rows = cards.map((c, position) => ({
    id: c.id ?? crypto.randomUUID(), set_id: setId, term: c.term, definition: c.definition,
    phonetic: c.phonetic || null, example_sentence: c.example_sentence || null,
    image_url: c.image_url ?? null, position,
  }))
  for (let i = 0; i < rows.length; i += 500) {
    const batch = rows.slice(i, i + 500)
    let { error } = await db.from('cards').upsert(batch)
    // Older installations store phonetic and example_sentence inside definition.
    if (error?.code === 'PGRST204' || error?.code === '42703') {
      const packed = batch.map(({ phonetic, example_sentence, ...c }) => ({
        ...c, definition: packCardDefinition(c.definition, phonetic, example_sentence),
      }))
      error = (await db.from('cards').upsert(packed)).error
    }
    if (error) throw error
  }
}

export async function createSet(db: SupabaseClient, userId: string, input: z.infer<typeof newSet>) {
  const { cards, folderIds, ...fields } = input
  if (cards.some(c => c.id)) throw new ApiError(400, 'Thẻ mới không được chứa ID.')
  const set = result(await db.from('sets').insert({ ...fields, owner_id: userId, is_public: false })
    .select().single())
  try {
    await saveCards(db, set.id, cards)
    if (folderIds.length) {
      const rows = [...new Set(folderIds)].map(folder_id => ({ folder_id, set_id: set.id }))
      const { error } = await db.from('folder_sets').insert(rows)
      if (error) throw error
    }
    if (input.is_public) {
      return result(await db.from('sets').update({ is_public: true }).eq('id', set.id)
        .eq('owner_id', userId).select().single())
    }
    return set
  } catch (error) {
    const cleanup = await db.from('sets').delete().eq('id', set.id).eq('owner_id', userId)
    if (cleanup.error) console.error('Failed to remove incomplete set', set.id)
    throw error
  }
}

export async function updateSet(db: SupabaseClient, userId: string, setId: string, input: z.infer<typeof patchSet>) {
  const { cards, version, ...fields } = input
  const current = result(await db.from('sets').select('updated_at').eq('id', setId)
    .eq('owner_id', userId).maybeSingle())
  const existing = cards ? await getCards(db, setId) : []
  const keep = new Set(cards?.flatMap(c => c.id ? [c.id] : []))
  if (cards) {
    const known = new Map(existing.map(c => [c.id, c]))
    if (keep.size !== cards.filter(c => c.id).length || [...keep].some(key => !known.has(key))) {
      throw new ApiError(400, 'ID thẻ không thuộc bộ này hoặc bị trùng.')
    }
    for (const card of cards) {
      if (card.id && card.image_url === undefined) card.image_url = known.get(card.id)?.image_url
    }
  }
  // Claim the revision before writing cards, so a stale editor cannot delete newer cards.
  // Hide before edits if requested. Only publish after old cards have been removed.
  const initial = cards ? (fields.is_public === false ? { is_public: false } : {}) : fields
  const { data, error } = await db.from('sets').update({ ...initial, updated_at: new Date().toISOString() })
    .eq('owner_id', userId).eq('id', setId).eq('updated_at', version ?? current.updated_at)
    .select().maybeSingle()
  if (error) throw error
  if (!data) throw new ApiError(409, 'Học phần đã thay đổi, vui lòng tải lại trước khi sửa.')
  if (cards) {
    await saveCards(db, setId, cards)
    const removed = existing.filter(c => !keep.has(c.id)).map(c => c.id)
    for (let i = 0; i < removed.length; i += 100) {
      const deletion = await db.from('cards').delete().eq('set_id', setId).in('id', removed.slice(i, i + 100))
      if (deletion.error) throw deletion.error
    }
    if (Object.keys(fields).length) {
      const final = await db.from('sets').update(fields).eq('id', setId)
        .eq('owner_id', userId).eq('updated_at', data.updated_at).select().maybeSingle()
      if (final.error) throw final.error
      if (!final.data) throw new ApiError(409, 'Học phần đã thay đổi. Vui lòng tải lại.')
      return final.data
    }
  }
  return data
}
