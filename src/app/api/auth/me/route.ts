import { api } from '@/server/http'

export const GET = api(async ({ userId }) => ({
  user: userId ? { id: userId } : null,
}))
