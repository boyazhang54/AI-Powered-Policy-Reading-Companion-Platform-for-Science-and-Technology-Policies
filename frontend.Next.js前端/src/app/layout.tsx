'use client'
import { useState, useEffect } from 'react'
import '../styles/globals.css'
import Sidebar from '@/components/Sidebar'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [username, setUsername] = useState('')
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function readAuth() {
    const name = localStorage.getItem('username') || ''
    setUsername(name)
  }

  useEffect(() => {
    setMounted(true)
    readAuth()
    window.addEventListener('storage', readAuth)
    window.addEventListener('auth-change', readAuth)
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('storage', readAuth)
      window.removeEventListener('auth-change', readAuth)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user_id')
    localStorage.removeItem('username')
    setUsername('')
    window.dispatchEvent(new Event('storage'))
    window.location.href = '/'
  }

  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass shadow-soft' : ''
        }`}>
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 rounded-xl hover:bg-slate-100/80 transition-colors" title="菜单">
                  <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                </button>
                <a href="/" className="flex items-center gap-2.5 group">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold shadow-glow group-hover:scale-105 transition-transform duration-300">
                    P
                  </div>
                  <span className="text-lg font-bold tracking-tight hidden sm:block">
                    <span className="gradient-text">PolicyReader</span>
                  </span>
                </a>
              </div>

              <div className="flex items-center gap-1 sm:gap-3 text-sm font-medium">
                {mounted && (
                  username ? (
                    <div className="flex items-center gap-2">
                      <a href="/profile" className="hidden lg:inline-flex px-3 py-1.5 rounded-lg text-slate-500 hover:text-primary hover:bg-primary-50/60 transition-all duration-200">
                        我的画像
                      </a>
                      <a href="/me" className="hidden lg:inline-flex px-3 py-1.5 rounded-lg text-slate-500 hover:text-primary hover:bg-primary-50/60 transition-all duration-200">
                        个人中心
                      </a>
                      <a href="/admin" className="p-1.5 rounded-lg text-slate-400 hover:text-secondary hover:bg-purple-50 transition-all duration-200" title="管理后台">
                        <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.542-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                      </a>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary-50 to-purple-50 rounded-xl border border-primary-100/50">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
                          {username[0].toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold text-slate-700 hidden sm:inline">{username}</span>
                        <button onClick={handleLogout} className="ml-1 text-slate-400 hover:text-red-400 transition-colors text-xs" title="退出登录">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></svg>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <a href="/login" className="btn-primary !px-4 !py-1.5 text-sm">
                      登录 / 注册
                    </a>
                  )
                )}
              </div>
            </div>
          </div>
        </nav>

        <div className="flex pt-16 min-h-screen">
          <Sidebar username={mounted ? username : null} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
        </div>
      </body>
    </html>
  )
}
