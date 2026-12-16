import { api, body, id, requireUser, result } from '@/server/http'
import { sessionInput } from '@/server/progress'

type Params = { id: string }

export const GET = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  const { data, error } = await ctx.db.from('set_study_sessions').select('*')
    .eq('user_id', userId).eq('set_id', id.parse(params.id)).maybeSingle()
  if (error) throw error
  return { session: data }
})

export const PUT = api<Params>(async (ctx, params) => {
  const user_id = requireUser(ctx)
  const set_id = id.parse(params.id)
  const values = await body(ctx.request, sessionInput)
  result(await ctx.db.from('sets').select('id').eq('id', set_id).maybeSingle())
  const session = { ...values, user_id, set_id, updated_at: new Date().toISOString() }
  const { error } = await ctx.db.from('set_study_sessions').upsert(session, { onConflict: 'user_id,set_id' })
  if (error) throw error
  return { session }
})

export const DELETE = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  const { error } = await ctx.db.from('set_study_sessions').delete()
    .eq('user_id', userId).eq('set_id', id.parse(params.id))
  if (error) throw error
  return { ok: true }
})
