import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseUrl, getSupabaseAnonKey } from './client'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const isAuthPage = pathname === '/login' || pathname === '/signup'
  const isNavigation = request.method === 'GET' || request.method === 'HEAD'
  const protectedRoutes = ['/dashboard', '/sets/new']
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  if ((user && isAuthPage && isNavigation) || (!user && isProtected)) {
    const url = request.nextUrl.clone()
    url.pathname = user ? '/dashboard' : '/login'
    if (user) url.search = ''

    const redirect = NextResponse.redirect(url)
    // getUser có thể vừa làm mới hoặc xóa cookie phiên.
    for (const cookie of supabaseResponse.cookies.getAll()) {
      redirect.cookies.set(cookie)
    }
    redirect.headers.set('Cache-Control', 'private, no-store')
    return redirect
  }

  return supabaseResponse
}
