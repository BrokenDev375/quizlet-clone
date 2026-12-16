import 'server-only'
import { z } from 'zod'
import { api, ApiError, body, requireUser } from './http'

const promptInput = z.object({
  setTitle: z.string().max(500).default(''),
  cards: z.array(z.object({
    id: z.string().optional(),
    term: z.string().trim().min(1).max(2000),
    definition: z.string().trim().min(1).max(5000),
    phonetic: z.string().nullish(),
  })).min(1).max(20),
})

// Per-process burst limit. Also configure a project quota at the provider.
const windows = new Map<string, { until: number; count: number }>()
export function aiRoute(generate: (input: z.infer<typeof promptInput>) => Promise<unknown>) {
  return api(async ctx => {
    const userId = requireUser(ctx)
    const input = await body(ctx.request, promptInput, 128_000)
    const now = Date.now()
    for (const [key, entry] of windows) if (entry.until <= now) windows.delete(key)
    const bucket = windows.get(userId) ?? { until: now + 60_000, count: 0 }
    if (++bucket.count > 12) throw new ApiError(429, 'Quá nhiều yêu cầu AI. Vui lòng thử lại sau một phút.')
    windows.set(userId, bucket)
    try {
      return await generate(input)
    } catch {
      throw new ApiError(502, 'Chưa tạo được bài tập AI. Vui lòng thử lại sau.')
    }
  })
}
