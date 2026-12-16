import { api, id, requireUser, result } from '@/server/http'

type Params = { id: string; setId: string }

export const PUT = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  const folder_id = id.parse(params.id)
  const set_id = id.parse(params.setId)
  result(await ctx.db.from('folders').select('id').eq('id', folder_id).eq('owner_id', userId).maybeSingle())
  result(await ctx.db.from('sets').select('id').eq('id', set_id).maybeSingle())
  const { error } = await ctx.db.from('folder_sets').upsert({ folder_id, set_id },
    { onConflict: 'folder_id,set_id', ignoreDuplicates: true })
  if (error) throw error
  return { ok: true }
})

export const DELETE = api<Params>(async (ctx, params) => {
  requireUser(ctx)
  const { error } = await ctx.db.from('folder_sets').delete()
    .eq('folder_id', id.parse(params.id)).eq('set_id', id.parse(params.setId))
  if (error) throw error
  return { ok: true }
})
