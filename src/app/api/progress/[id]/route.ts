import { api, id, requireUser } from '@/server/http'
import { readProgress } from '@/server/progress'

type Params = { id: string }

export const GET = api<Params>(async (ctx, params) => ({
  progress: await readProgress(ctx.db, requireUser(ctx), id.parse(params.id)),
}))

export const DELETE = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  const rows = await readProgress(ctx.db, userId, id.parse(params.id))
  for (let i = 0; i < rows.length; i += 100) {
    const ids = rows.slice(i, i + 100).map(row => row.card_id)
    const { error } = await ctx.db.from('study_progress').delete().eq('user_id', userId).in('card_id', ids)
    if (error) throw error
  }
  return { ok: true }
})
