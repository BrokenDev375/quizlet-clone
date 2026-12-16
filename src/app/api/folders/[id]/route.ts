import { api, body, id, requireUser, result } from '@/server/http'
import { folderDetail, folderInput } from '@/server/folders'

type Params = { id: string }

export const GET = api<Params>((ctx, params) => folderDetail(ctx.db, requireUser(ctx), id.parse(params.id)))

export const PATCH = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  const fields = await body(ctx.request, folderInput)
  const folder = result(await ctx.db.from('folders').update({ ...fields, updated_at: new Date().toISOString() })
    .eq('owner_id', userId).eq('id', id.parse(params.id)).select().maybeSingle())
  return { folder }
})

export const DELETE = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  return result(await ctx.db.from('folders').delete().eq('owner_id', userId)
    .eq('id', id.parse(params.id)).select('id').maybeSingle())
})
