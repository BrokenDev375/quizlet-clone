'use client'

import type { User as AuthUser } from '@supabase/supabase-js'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Plus, Search, Compass, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { BRAND } from '@/lib/brand'

export function Navbar() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="yuban-header sticky top-0 z-50 w-full border-b backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo & Nav */}
        <div className="flex items-center gap-6">
          <Link href="/" aria-label={BRAND.name} className="flex items-center gap-2.5 font-black text-xl tracking-tight hover:opacity-90 transition">
            <BrandLogo inverse />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/explore"
              className="yuban-nav-link flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition"
            >
              <Compass className="size-4" />
              Khám phá
            </Link>
            {user && (
              <Link
                href="/dashboard"
                className="yuban-nav-link flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition"
              >
                <LayoutDashboard className="size-4" />
                Thư viện của tôi
              </Link>
            )}
          </nav>
        </div>

        {/* Center: Search Bar */}
        <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="yuban-search-icon absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              aria-label="Tìm kiếm học phần"
              placeholder="Tìm kiếm bộ thẻ, từ vựng, môn học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="yuban-header-search w-full pl-9 pr-4 py-1.5 text-sm bg-muted/50 hover:bg-muted/80 focus:bg-background border border-border/80 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
            />
          </div>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <Link href="/sets/new">
            <Button size="sm" aria-label="Tạo học phần" className="yuban-header-action text-white shadow-sm gap-1.5 rounded-full px-4">
              <Plus className="size-4" />
              <span className="hidden sm:inline">Tạo học phần</span>
            </Button>
          </Link>

          {!loading && (
            user ? (
              <div className="flex items-center gap-2">
                <Link href={`/profile/${user.user_metadata?.username || user.email?.split('@')[0]}`}>
                  <div className="yuban-header-avatar size-8 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-bold text-xs flex items-center justify-center border border-brand-200 dark:border-brand-800 hover:ring-2 hover:ring-brand-400 transition" title={user.email}>
                    {user.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                </Link>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="yuban-header-icon"
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="yuban-header-icon">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" variant="outline" className="yuban-header-action hidden sm:inline-flex border-brand-600/30 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50">
                    Đăng ký
                  </Button>
                </Link>
              </div>
            )
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="yuban-header-icon md:hidden p-2 rounded-lg"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div id="mobile-navigation" className="yuban-mobile-menu md:hidden border-t p-4 space-y-3">
          <form onSubmit={handleSearch} className="w-full">
            <div className="relative w-full">
              <Search className="yuban-search-icon absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                aria-label="Tìm kiếm học phần trên điện thoại"
                placeholder="Tìm kiếm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="yuban-header-search w-full pl-9 pr-4 py-2 text-sm bg-muted/50 border border-border rounded-lg"
              />
            </div>
          </form>
          <div className="flex flex-col gap-1 pt-2">
            <Link
              href="/explore"
              onClick={() => setMobileMenuOpen(false)}
              className="yuban-nav-link flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg hover:bg-muted"
            >
              <Compass className="size-4" />
              Khám phá
            </Link>
            {user && (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="yuban-nav-link flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg hover:bg-muted"
              >
                <LayoutDashboard className="size-4" />
                Thư viện của tôi
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
