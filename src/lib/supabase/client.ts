import { createBrowserClient } from '@supabase/ssr'

export function getSupabaseUrl(): string {
  const envUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim()
  
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(envUrl)) return envUrl

  // Extract project ref from any malformed supabase URL (including missing 'o' like .supabase.c or trailing /rest/v1)
  const match =
    envUrl.match(/([a-z0-9-]{15,30})\.supabase/i) ||
    envUrl.match(/([a-z0-9]{20})/i)
    
  if (match && match[1]) {
    return `https://${match[1]}.supabase.co`
  }

  // Fallback default
  return 'https://downjqvzgmefflxadbem.supabase.co'
}

export function getSupabaseAnonKey(): string {
  const envKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
  const cleanKey = envKey.replace(/^["'\s]+|["'\s]+$/g, '').trim()
  
  if (cleanKey && (cleanKey.startsWith('eyJ') || cleanKey.startsWith('sb_publishable_'))) {
    return cleanKey
  }

  // Fallback to active project anon key
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRvd25qcXZ6Z21lZmZseGFkYmVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3OTg1NzYsImV4cCI6MjEwMjM3NDU3Nn0.-HGH6IbexNZ-iP2M5JJ_e3dcBj7min9_X-ikL-Vdl1Q'
}

export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey())
}

export async function signInWithGoogle(supabase: ReturnType<typeof createClient>, redirectTo: string) {
  const response = await fetch(`${getSupabaseUrl()}/auth/v1/settings`, {
    headers: { apikey: getSupabaseAnonKey() },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error('Không thể kiểm tra đăng nhập Google. Vui lòng thử lại hoặc dùng email và mật khẩu.')
  }

  const settings: { external?: { google?: boolean } } = await response.json()
  if (!settings.external?.google) {
    throw new Error('Đăng nhập Google chưa được bật. Bạn có thể dùng email và mật khẩu để tiếp tục.')
  }

  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
  if (error) throw error
}
