import 'server-only'
import { z } from 'zod'
import { createClient } from './server'

const credentials = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
  fullName: z.string().optional(),
})

export async function passwordAuth(request: Request, mode: 'login' | 'signup') {
  const input = credentials.safeParse(await request.json().catch(() => null))
  if (!input.success) {
    return Response.json({ error: 'Vui lòng nhập đầy đủ email và mật khẩu' }, { status: 400 })
  }

  const { email, password, fullName } = input.data
  // Supabase SSR writes the same project-scoped, chunked cookies used by protected routes.
  const db = await createClient()
  const { data, error } = mode === 'login'
    ? await db.auth.signInWithPassword({ email, password })
    : await db.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName ?? '',
            username: email.split('@')[0] + '_' + crypto.randomUUID().slice(0, 6),
          },
        },
      })

  if (error) {
    const message = error.message === 'Invalid login credentials'
      ? 'Email hoặc mật khẩu không chính xác'
      : error.message
    return Response.json({ error: message }, { status: error.status === 429 ? 429 : 400 })
  }
  return Response.json(
    { success: true, user: data.user, session: data.session },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
