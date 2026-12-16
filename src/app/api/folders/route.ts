import { api, body, requireUser, result } from '@/server/http'
import { folderInput, listFolders } from '@/server/folders'

export const GET = api(ctx => listFolders(ctx.db, requireUser(ctx)))

export const POST = api(async ctx => {
  const owner_id = requireUser(ctx)
  const fields = await body(ctx.request, folderInput)
  const folder = result(await ctx.db.from('folders').insert({ ...fields, owner_id }).select().single())
  return { folder: { ...folder, set_count: 0, folder_sets: [] } }
})
