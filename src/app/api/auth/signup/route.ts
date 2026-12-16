import { passwordAuth } from '@/lib/supabase/auth-helper'

export function POST(request: Request) {
  return passwordAuth(request, 'signup')
}
