import { api, body, requireUser } from '@/server/http'
import { syncInput, syncProgress } from '@/server/progress'

export const POST = api(async ctx => syncProgress(ctx.db, requireUser(ctx), await body(ctx.request, syncInput)))
