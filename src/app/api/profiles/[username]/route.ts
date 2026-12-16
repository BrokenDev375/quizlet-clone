import { api, result } from '@/server/http'
import { listSets } from '@/server/sets'

export const GET = api<{ username: string }>(async ({ db }, { username }) => {
  const profile = result(await db.from('profiles').select('id,username,full_name,avatar_url,created_at,updated_at')
    .eq('username', username).maybeSingle())
  return { profile, sets: await listSets(db, profile.id, true) }
})
