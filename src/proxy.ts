import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  // Các API tự xác minh phiên theo request, kể cả Bearer từ Android.
  if (request.nextUrl.pathname.startsWith('/api/')) return
  return updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Khớp tất cả các route ngoại trừ:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Các file tĩnh có extension
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
