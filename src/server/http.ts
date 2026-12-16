import 'server-only'
import { createClient as createSupabase, type SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseAnonKey, getSupabaseUrl } from '@/lib/supabase/client'

export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message) }
}

export const id = z.uuid()
export const notFound = () => new ApiError(404, 'Không tìm thấy dữ liệu hoặc bạn không có quyền truy cập.')

export function result<T extends { data: unknown; error: { code: string } | null }>(response: T): NonNullable<T["data"]> {
  if (response.error) throw response.error
  if (response.data === null) throw notFound()
  return response.data as NonNullable<T["data"]>
}

export async function body<T>(request: Request, schema: z.ZodType<T>, max = 4_000_000): Promise<T> {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    throw new ApiError(415, 'Yêu cầu dữ liệu JSON.')
  }
  const tooLarge = new ApiError(413, 'Dữ liệu vượt quá dung lượng cho phép.')
  if (Number(request.headers.get('content-length')) > max) throw tooLarge
  const reader = request.body?.getReader()
  if (!reader) throw new ApiError(400, 'Thiếu dữ liệu.')
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > max) {
      await reader.cancel()
      throw tooLarge
    }
    chunks.push(value)
  }
  let input: unknown
  try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new ApiError(400, 'JSON không hợp lệ.') }
  return schema.parse(input)
}

type Context = { db: SupabaseClient; userId: string | null; request: Request }
export function requireUser(ctx: Context) {
  if (!ctx.userId) throw new ApiError(401, 'Vui lòng đăng nhập để tiếp tục.')
  const expected = ctx.request.headers.get('x-study-user')
  if (expected && expected !== ctx.userId) throw new ApiError(409, 'Tài khoản đã thay đổi. Vui lòng tải lại.')
  return ctx.userId
}

async function context(request: Request): Promise<Context> {
  const authorization = request.headers.get('authorization')
  if (authorization !== null) {
    const token = /^Bearer ([^\s]+)$/i.exec(authorization)?.[1]
    if (!token) throw new ApiError(401, 'Access token không hợp lệ.')
    // Verify and query with the same JWT. Never fall back to cookies on a Bearer failure.
    const db = createSupabase(getSupabaseUrl(), getSupabaseAnonKey(), {
      global: { headers: { Authorization: 'Bearer ' + token } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
    const { data, error } = await db.auth.getUser(token)
    if (error?.status && error.status >= 500) throw new ApiError(503, 'Tạm thời không xác minh được tài khoản.')
    if (error || !data.user) throw new ApiError(401, 'Phiên đăng nhập không hợp lệ.')
    return { db, userId: data.user.id, request }
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('origin')
    // Next can normalize the URL hostname to localhost even for a request to 127.0.0.1.
    const url = new URL(request.url)
    const host = request.headers.get('host') ?? url.host
    const protocol = request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : url.protocol
    if ((origin && origin !== protocol + '//' + host) || request.headers.get('sec-fetch-site') === 'cross-site') {
      throw new ApiError(403, 'Nguồn yêu cầu không hợp lệ.')
    }
  }
  const db = await createClient()
  const { data, error } = await db.auth.getUser()
  if (error?.status && error.status >= 500) throw new ApiError(503, 'Tạm thời không xác minh được tài khoản.')
  if (error && error.name !== 'AuthSessionMissingError') throw new ApiError(401, 'Phiên đăng nhập không hợp lệ.')
  return { db, userId: data.user?.id ?? null, request }
}

const headers = { 'Cache-Control': 'private, no-store' }

export function api<P extends Record<string, string> = Record<string, never>>(
  run: (ctx: Context, params: P) => Promise<unknown>
) {
  return async (request: Request, route: { params: Promise<P> }) => {
    try {
      const data = await run(await context(request), await route.params)
      return Response.json(data, { headers })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return Response.json({ error: 'Dữ liệu không hợp lệ.', fields: error.issues.slice(0, 8).map(i => i.path.join('.')) }, { status: 400, headers })
      }
      if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status, headers })
      const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined
      if (code === '42501') return Response.json({ error: 'Không có quyền thực hiện.' }, { status: 403, headers })
      if (code === '23505') return Response.json({ error: 'Dữ liệu đã tồn tại.' }, { status: 409, headers })
      console.error('API request failed', request.method, new URL(request.url).pathname, code)
      return Response.json({ error: 'Không thể xử lý yêu cầu. Vui lòng thử lại.' }, { status: 500, headers })
    }
  }
}
