import { request } from '@/lib/api'
import { createClient } from '@/lib/supabase/client'
import type { SetStudySession } from '@/types/database.types'

export function progressKey(setId: string, userId?: string) {
  return 'quizlet_learn_progress_' + (userId ?? 'guest') + '_' + setId
}

async function scope(setId: string) {
  // Used only to partition local data. The server verifies the actual user.
  const { data } = await createClient().auth.getSession()
  const user = data.session?.user.id
  return {
    user,
    key: 'quizlet_study_session_' + (user ?? 'guest') + '_' + setId,
    path: 'progress/' + encodeURIComponent(setId) + '/session',
  }
}

// Preserve navigation order even when a previous save takes longer.
let pending = Promise.resolve()
export function enqueueSave(save: () => Promise<void>) {
  const task = pending.then(save)
  pending = task.catch(() => console.warn('Chưa đồng bộ được tiến độ học.'))
  return task
}

export function saveStudySession(session: {
  setId: string
  mode: SetStudySession['last_mode']
  cardIndex: number
  batchIndex?: number
}) {
  const target = scope(session.setId)
  const data: SetStudySession = {
    set_id: session.setId,
    last_mode: session.mode,
    last_card_index: Math.max(0, session.cardIndex),
    last_batch_index: session.batchIndex ?? 0,
    updated_at: new Date().toISOString(),
  }
  return enqueueSave(async () => {
    const { user, key, path } = await target
    try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* Storage disabled. */ }
    if (user) await request(path, 'PUT', data, user)
  })
}

export async function getStudySession(setId: string): Promise<SetStudySession | null> {
  await pending
  const { user, key, path } = await scope(setId)
  let local: SetStudySession | null = null
  try { local = JSON.parse(localStorage.getItem(key) ?? 'null') } catch { /* Use remote. */ }
  if (!user) return local
  try {
    const { session } = await request<{ session: SetStudySession | null }>(path, 'GET', undefined, user)
    if (session && (!local?.updated_at || Date.parse(session.updated_at ?? '') > Date.parse(local.updated_at))) {
      try { localStorage.setItem(key, JSON.stringify(session)) } catch { /* Storage disabled. */ }
      return session
    }
  } catch { /* Keep the local position while offline. */ }
  return local
}

export function clearStudySession(setId: string) {
  const target = scope(setId)
  return enqueueSave(async () => {
    const { user, key, path } = await target
    if (user) await request(path, 'DELETE', undefined, user)
    try { localStorage.removeItem(key) } catch { /* Storage disabled. */ }
  })
}
