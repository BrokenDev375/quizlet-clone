import { NextResponse, type NextRequest } from 'next/server'
import { BRAND } from '@/lib/brand'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  // Các API tự xác minh phiên theo request, kể cả Bearer từ Android.
  const { pathname, search } = request.nextUrl
  if (pathname === '/api' || pathname.startsWith('/api/')) return

  // Giữ callback trên host khởi tạo phiên và không chuyển tiếp các yêu cầu ghi.
  if (
    request.headers.get('host') === 'quizlet-clone-beta.vercel.app' &&
    (request.method === 'GET' || request.method === 'HEAD') &&
    !pathname.startsWith('/auth/') && !pathname.startsWith('/_next/')
  ) {
    const destination = new URL(BRAND.website)
    destination.pathname = pathname
    destination.search = search
    return NextResponse.redirect(destination, 308)
  }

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
