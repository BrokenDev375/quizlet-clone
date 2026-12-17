'use client'

import type { User as AuthUser } from '@supabase/supabase-js'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Plus, Search, LogOut, Menu, X, Moon, Sun } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { BRAND } from '@/lib/brand'

export function Navbar() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()
  const path = usePathname()
  const toggle = useRef<HTMLButtonElement>(null)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const html = document.documentElement
    const sync = () => setDark(html.classList.contains('dark'))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(html, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  function changeTheme() {
    const next = document.documentElement.classList.toggle('dark')
    try { localStorage.setItem('zhenda-theme', next ? 'dark' : 'light') } catch {}
  }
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
      setMobileMenuOpen(false)
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleLogout = async () => {
    setMobileMenuOpen(false)
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const close = () => setMobileMenuOpen(false)
  const nav = (
    <nav aria-label="Điều hướng chính">
      {[
        ['/', 'Trang chủ'], ['/explore', 'Khám phá'], ['/dashboard', 'Thư viện'],
      ].map(([href, label]) => (
        <Link key={href} href={href} onClick={close} aria-current={path === href ? 'page' : undefined}>{label}</Link>
      ))}
    </nav>
  )
  const search = (
    <form onSubmit={handleSearch} role="search" className="site-search">
      <Search size={19} aria-hidden />
      <input type="search" aria-label="Tìm kiếm học phần" placeholder="Tìm kiếm học phần..."
        value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
    </form>
  )
  return (
    <header className="site-header" onKeyDown={e => {
      if (e.key === 'Escape' && mobileMenuOpen) { close(); toggle.current?.focus() }
    }}>
      <div className="wrap site-row">
        <Link className="brand-link" href="/" aria-label={BRAND.name} onClick={close}><BrandLogo /></Link>
        <div className="site-wide">{nav}{search}</div>
        <div className="site-account">
          <button type="button" className="icon-button" aria-label={dark ? 'Giao diện sáng' : 'Giao diện tối'} onClick={changeTheme}>
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>
          {loading ? <div className="account-pending" /> : user ? <>
            <Link onClick={close} href="/sets/new" className="z-button primary create-link" aria-label="Tạo học phần">
              <Plus size={20} /><span>Tạo học phần</span>
            </Link>
            <Link onClick={close} aria-label="Hồ sơ cá nhân" className="user-icon" href={`/profile/${encodeURIComponent(user.user_metadata?.username || user.email?.split('@')[0] || '')}`}>
              {user.email?.[0]?.toUpperCase() || 'U'}
            </Link>
            <button className="icon-button wide-logout" aria-label="Đăng xuất" onClick={handleLogout}><LogOut size={19} /></button>
          </> : <>
            <Link onClick={close} href="/login" className="login-link">Đăng nhập</Link>
            <Link onClick={close} href="/signup" className="z-button primary signup-link">Đăng ký</Link>
          </>}
          <button ref={toggle} className="icon-button menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation">
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {mobileMenuOpen && <div className="mobile-nav wrap" id="mobile-navigation">
        {search}{nav}
        <Link onClick={close} href="/sets/new">Tạo học phần</Link>
        {user ? <button onClick={handleLogout}>Đăng xuất</button> : <>
          <Link onClick={close} href="/login">Đăng nhập</Link>
          <Link className="menu-signup" onClick={close} href="/signup">Đăng ký</Link>
        </>}
      </div>}
    </header>
  )
}
