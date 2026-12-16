import { api, body, id, requireUser, result } from '@/server/http'
import { getCards, getSet, patchSet, updateSet } from '@/server/sets'

type Params = { id: string }

export const GET = api<Params>(async ({ db }, params) => {
  const setId = id.parse(params.id)
  const set = await getSet(db, setId)
  return { set, cards: await getCards(db, setId) }
})

export const PATCH = api<Params>(async (ctx, params) => ({
  set: await updateSet(ctx.db, requireUser(ctx), id.parse(params.id), await body(ctx.request, patchSet)),
}))

export const DELETE = api<Params>(async (ctx, params) => {
  const userId = requireUser(ctx)
  return result(await ctx.db.from('sets').delete().eq('id', id.parse(params.id))
    .eq('owner_id', userId).select('id').maybeSingle())
})
