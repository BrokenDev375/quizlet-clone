import { api, body, requireUser } from '@/server/http'
import { createSet, listSets, newSet } from '@/server/sets'

export const GET = api(async ctx => {
  const query = new URL(ctx.request.url).searchParams
  const isPublic = query.get('scope') === 'public'
  return { sets: await listSets(ctx.db, isPublic ? undefined : requireUser(ctx), isPublic, query.get('q') ?? '') }
})

export const POST = api(async ctx => ({
  set: await createSet(ctx.db, requireUser(ctx), await body(ctx.request, newSet)),
}))
