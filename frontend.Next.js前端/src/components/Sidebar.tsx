'use client'
import { usePathname } from 'next/navigation'

interface SidebarProps {
  username: string | null
  open: boolean
  onClose: () => void
}

const features = [
  {
    key: 'home',
    label: '首页',
    desc: '科技前沿资讯',
    icon: 'M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
    href: '/',
    color: '#4f46e5',
    badge: null,
  },
  {
    key: 'reading',
    label: 'AI 伴读',
    desc: '智能解读新闻政策',
    icon: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25',
    href: '/#news',
    color: '#0891b2',
    badge: 'NEW',
  },
  {
    key: 'debate',
    label: 'AI 辩论',
    desc: '与 AI 深度思辨',
    icon: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
    href: '/debate',
    color: '#dc2626',
    badge: 'HOT',
  },
  {
    key: 'profile',
    label: '我的画像',
    desc: '科技素养分析',
    icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
    href: '/profile',
    color: '#7c3aed',
    badge: null,
  },
  {
    key: 'me',
    label: '个人中心',
    desc: '阅读记录与设置',
    icon: 'M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M12 10.5h.008v.008H12V10.5zm0 3h.008v.008H12V13.5zm0 3h.008v.008H12V16.5z',
    href: '/me',
    color: '#059669',
    badge: null,
  },
]

export default function Sidebar({ username, open, onClose }: SidebarProps) {
  const pathname = usePathname()
  const active = pathname === '/' ? 'home' : pathname.replace('/', '')

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`fixed top-16 left-0 bottom-0 w-72 z-40 bg-white/90 backdrop-blur-xl border-r border-gray-100/80 shadow-card-hover transform transition-transform duration-300 ease-out ${
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } lg:static lg:w-60 flex flex-col`}>
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="px-3 mb-4">
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">功能导航</p>
          </div>

          {features.map((f) => {
            const isActive = active === f.key
            const needAuth = ['profile', 'me'].includes(f.key) && !username

            return (
              <a
                key={f.key}
                href={needAuth ? '/login' : f.href}
                onClick={() => { if (window.innerWidth < 1024) onClose() }}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r shadow-sm'
                    : 'hover:bg-slate-50/80'
                }`}
                style={isActive ? { backgroundImage: `linear-gradient(to right, ${f.color}08, transparent)` } : {}}
              >
                <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 ${
                  isActive ? 'shadow-sm' : 'bg-slate-100/80 group-hover:bg-slate-200/60'
                }`} style={isActive ? { backgroundColor: `${f.color}12`, color: f.color } : {}}>
                  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-sm font-semibold truncate ${isActive ? '' : 'text-slate-600 group-hover:text-slate-900'}`} style={isActive ? { color: f.color } : {}}>
                      {f.label}
                    </span>
                    {f.badge && (
                      <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                        f.badge === 'HOT' ? 'bg-red-50 text-red-500' : 'bg-cyan-50 text-cyan-600'
                      }`}>
                        {f.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{needAuth ? '登录后可用' : f.desc}</p>
                </div>

                {isActive && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1 h-5 rounded-full" style={{ backgroundColor: f.color }} />
                )}
              </a>
            )
          })}

          <div className="pt-4 pb-2">
            <div className="px-3 mb-3">
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">快捷入口</p>
            </div>

            {username && (
              <a href="/admin" onClick={() => window.innerWidth < 1024 && onClose()}
                className="group flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50/80 transition-all duration-200">
                <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-500 group-hover:bg-purple-100 transition-colors">
                  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.542-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                </div>
                <div>
                  <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">管理后台</span>
                  <p className="text-[11px] text-slate-400">数据管理与配置</p>
                </div>
              </a>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-100/60">
          <div className="card-premium p-3.5 !rounded-xl">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
                P
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700">PolicyReader</p>
                <p className="text-[10px] text-slate-400">v2.0 · AI 驱动</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              科技政策伴读系统，用 AI 赋能你的科技素养提升之旅
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
