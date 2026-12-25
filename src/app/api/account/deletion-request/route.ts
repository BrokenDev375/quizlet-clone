import { z } from 'zod'
import { api, ApiError, body, requireUser } from '@/server/http'

const fields = 'id,status,created_at,updated_at,confirmed_at,user_message'
const confirmation = z.union([
  z.object({ confirm: z.literal(true) }).strict(),
  z.object({ action: z.enum(['confirm', 'cancel']) }).strict(),
])
function enabled() {
  if (process.env.ZHENDA_DELETION_REQUESTS_ENABLED !== 'true') {
    throw new ApiError(503, 'Chức năng tiếp nhận yêu cầu chưa sẵn sàng. Vui lòng quay lại sau.')
  }
}
function failure() {
  // Do not expose database details or report a request as saved after a failed write.
  return new ApiError(503, 'Chưa thể kiểm tra hoặc lưu yêu cầu. Vui lòng thử lại.')
}
export const GET = api(async (ctx) => {
  const account = requireUser(ctx)
  enabled()
  const { data, error } = await ctx.db.from('account_deletion_requests')
    .select(fields).eq('account_id', account).maybeSingle()
  if (error) throw failure()
  return { request: data }
})
export const POST = api(async (ctx) => {
  requireUser(ctx)
  enabled()
  const input = await body(ctx.request, confirmation, 256)
  const { data, error } = 'action' in input
    ? await ctx.db.rpc('respond_account_deletion', { response: input.action }).select(fields).single()
    : await ctx.db.rpc('request_account_deletion').select(fields).single()
  if (error?.code === '22023') throw new ApiError(409, 'Trạng thái yêu cầu đã thay đổi. Vui lòng kiểm tra lại.')
  if (error || !data) throw failure()
  return { request: data }
})
