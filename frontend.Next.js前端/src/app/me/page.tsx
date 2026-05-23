'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiGet, apiPost } from '@/lib/api'

type Tab = 'profile' | 'password' | 'reads' | 'debates'

export default function MePage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('profile')
  const [profile, setProfile] = useState<any>(null)
  const [reads, setReads] = useState<any[]>([])
  const [debates, setDebates] = useState<any[]>([])

  const [oldPwd, setOldPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [pwdMsg, setPwdMsg] = useState('')

  useEffect(() => {
    if (!localStorage.getItem('token')) router.push('/login')
    loadProfile(); loadReads(); loadDebates()
  }, [])

  async function loadProfile() { try { const d = await apiGet<any>('/api/me/profile'); setProfile(d) } catch {} }
  async function loadReads() { try { const d = await apiGet<any>('/api/me/reading-history'); setReads(d.items || []) } catch {} }
  async function loadDebates() { try { const d = await apiGet<any>('/api/me/debate-history'); setDebates(d.items || []) } catch {} }

  async function handleChangePassword() {
    setPwdMsg('')
    if (newPwd !== confirmPwd) { setPwdMsg('两次密码不一致'); return }
    if (newPwd.length < 4) { setPwdMsg('新密码至少4位'); return }
    try {
      await apiPost('/api/me/password', { old_password: oldPwd, new_password: newPwd })
      setPwdMsg('✅ 密码修改成功！')
      setOldPwd(''); setNewPwd(''); setConfirmPwd('')
    } catch (e: any) { setPwdMsg(e.message) }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user_id')
    localStorage.removeItem('username')
    router.push('/login')
  }

  const tabs = [
    { key: 'profile' as Tab, label: '我的画像', icon: 'M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5' },
    { key: 'password' as Tab, label: '安全设置', icon: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25H15z' },
    { key: 'reads' as Tab, label: '阅读记录', icon: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25' },
    { key: 'debates' as Tab, label: '辩论历史', icon: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">个人中心</h1>
          <p className="text-sm text-slate-400 mt-1">管理你的账号与数据</p>
        </div>
        <button onClick={logout} className="btn-secondary !px-4 !py-2 text-sm inline-flex items-center gap-1.5 !text-red-500 !border-red-200 hover:!bg-red-50 hover:!border-red-300 transition-all duration-200">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></svg>
          退出登录
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/60 backdrop-blur rounded-xl border border-gray-100/80 shadow-card mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap rounded-lg transition-all duration-200 ${
              tab === t.key
                ? 'bg-white text-primary shadow-sm border border-gray-100/80'
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}>
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d={t.icon} /></svg>
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && profile && (
        <div className="space-y-5 animate-slide-up">
          {/* User Card */}
          <div className="card-premium p-6 sm:p-8 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6 pb-6 border-b border-gray-100/80">
              <div className="shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-indigo-500 to-secondary flex items-center justify-center text-white text-2xl font-extrabold shadow-glow">
                {profile.username[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-slate-900">{profile.username}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg ${profile.role === 'admin'
                    ? 'bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 border border-purple-200/50'
                    : 'bg-slate-100 text-slate-600 border border-slate-200/50'
                    }`}>
                    {profile.role === 'admin' ? (
                      <>
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd"/></svg>
                        管理员
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                        普通用户
                      </>
                    )}
                  </span>
                  <span className="px-3 py-1 bg-gradient-to-r from-accent-50 to-amber-50 text-accent-700 text-xs font-semibold rounded-lg border border-accent-200/50">
                    Lv.{profile.level}
                  </span>
                </div>
              </div>
            </div>

            {/* Dimensions Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(profile.dimensions || {}).map(([k, v]: [string, any], idx) => {
                const colors = [
                  { gradient: 'from-blue-500 to-cyan-500', bg: 'from-blue-50 to-cyan-50' },
                  { gradient: 'from-violet-500 to-purple-500', bg: 'from-violet-50 to-purple-50' },
                  { gradient: 'from-pink-500 to-rose-500', bg: 'from-pink-50 to-rose-50' },
                  { gradient: 'from-emerald-500 to-teal-500', bg: 'from-emerald-50 to-teal-50' },
                ]
                const c = colors[idx % colors.length]
                return (
                  <div key={k} className={`p-5 bg-gradient-to-br ${c.bg} rounded-2xl border border-gray-100/80 group hover:shadow-card-hover transition-all duration-300`}>
                    <div className={`text-2xl sm:text-3xl font-extrabold bg-gradient-to-r ${c.gradient} bg-clip-text text-transparent`}>{Math.round(Math.min(v, 100))}%</div>
                    <div className="text-xs text-slate-500 mt-1.5 font-semibold">{k}</div>
                    <div className="w-full bg-white/70 rounded-full h-1.5 mt-3 overflow-hidden shadow-inner">
                      <div className={`bg-gradient-to-r ${c.gradient} h-full rounded-full transition-all duration-1000 ease-out`} style={{ width: `${Math.min(v, 100)}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Suggestions */}
          {profile.suggestions?.length > 0 && (
            <div className="card-premium p-6 sm:p-8 animate-slide-up" style={{ animationDelay: '150ms' }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">AI 提升建议</h3>
                  <p className="text-xs text-slate-400 mt-0.5">个性化成长路径</p>
                </div>
              </div>
              <ul className="space-y-3">
                {profile.suggestions.map((s: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600 p-4 bg-gradient-to-r from-amber-50/50 to-transparent rounded-xl border-l-[3px] border-amber-300 hover:border-amber-400 hover:bg-amber-50/80 transition-all duration-300 group">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white text-[11px] font-bold flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed group-hover:text-slate-800 transition-colors">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && !profile && (
        <div className="card-premium p-8 text-center animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </div>
          <p className="text-slate-500 text-sm">无法加载画像数据</p>
          <p className="text-slate-400 text-xs mt-1">请检查网络连接或稍后重试</p>
          <button onClick={loadProfile} className="mt-3 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 transition-colors">
            重新加载
          </button>
        </div>
      )}

      {/* Password Tab */}
      {tab === 'password' && (
        <div className="max-w-md animate-slide-up space-y-4">
          <div className="card-premium p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-100 to-rose-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25H15z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">安全设置</h3>
                <p className="text-xs text-slate-400 mt-0.5">修改登录密码</p>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">当前密码</label>
              <input type="password" value={oldPwd} onChange={e => setOldPwd(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all duration-200 placeholder:text-slate-300"
                placeholder="输入当前密码" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">新密码</label>
              <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all duration-200 placeholder:text-slate-300"
                placeholder="至少4位字符" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">确认新密码</label>
              <input type="password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all duration-200 placeholder:text-slate-300"
                placeholder="再次输入新密码" />
            </div>

            {pwdMsg && (
              <div className={`flex items-center gap-2.5 p-3.5 text-sm rounded-xl animate-fade-in ${
                pwdMsg.includes('✅')
                  ? 'bg-emerald-50 border border-emerald-200/50 text-emerald-700'
                  : 'bg-red-50 border border-red-200/50 text-red-600'
              }`}>
                <span>{pwdMsg.includes('✅') ? '✓' : '✕'}</span><span>{pwdMsg}</span>
              </div>
            )}

            <button onClick={handleChangePassword} disabled={!oldPwd || !newPwd} className="btn-primary w-full py-3 text-sm font-medium">
              确认修改
            </button>
          </div>
        </div>
      )}

      {/* Reading History Tab */}
      {tab === 'reads' && (
        <div className="animate-slide-up space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-slate-700">共 <span className="gradient-text font-bold">{reads.length}</span> 条记录</span>
            </div>
          </div>

          {reads.length > 0 ? (
            <div className="space-y-3">
              {reads.map((r, i) => (
                <div key={i} className="card-premium p-5 flex items-center gap-4 group cursor-default animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-slate-800 truncate group-hover:text-primary transition-colors duration-200">{r.news_title}</div>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                        {new Date(r.read_at).toLocaleString('zh-CN')}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {Math.round(r.duration_seconds / 60)} 分钟
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card-premium p-16 text-center animate-fade-in">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                <svg className="w-7 h-7 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
              <p className="text-lg font-bold text-slate-700 mb-1">暂无阅读记录</p>
              <p className="text-sm text-slate-400">去首页看看新闻吧</p>
            </div>
          )}
        </div>
      )}

      {/* Debate History Tab */}
      {tab === 'debates' && (
        <div className="animate-slide-up space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
              <svg className="w-4 h-4 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-slate-700">共 <span className="gradient-text font-bold">{debates.length}</span> 场辩论</span>
          </div>

          {debates.length > 0 ? (
            <div className="space-y-3">
              {debates.map((d, i) => (
                <div key={i} className="card-premium p-5 sm:p-6 group animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-slate-800 group-hover:text-primary transition-colors duration-200 line-clamp-2">{d.topic}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-lg bg-blue-50 text-blue-600 border border-blue-100/50">
                          {d.stance || '中立'}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-lg ${d.status === 'ended' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' : 'bg-amber-50 text-amber-600 border border-amber-100/50'}`}>
                          {d.status === 'ended' ? '已结束' : '进行中'}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 text-slate-500">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 01-.375.375H6.75a.375.375 0 01-.375-.375v-3a.375.375 0 01.375-.375h1.5a.375.375 0 01.375.375v3zM12 8.25a.375.375 0 01.375.375v3a.375.375 0 01-.375.375h-1.5A.375.375 0 0110.125 12v-3A.375.375 0 0110.5 8.25h1.5zM15.75 8.25a.375.375 0 01.375.375v3a.375.375 0 01-.375.375h-1.5a.375.375 0 01-.375-.375v-3a.375.375 0 01.375-.375h1.5z" /></svg>
                          {d.message_count} 条消息
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-[11px] text-slate-400 font-medium whitespace-nowrap">{new Date(d.created_at).toLocaleDateString('zh-CN')}</div>
                  </div>

                  {d.status === 'ended' && (
                    <div className="mt-5 pt-4 border-t border-gray-100/80 grid grid-cols-3 gap-3">
                      {[
                        { l: '逻辑', v: d.ai_score_logic, c: 'from-blue-500 to-cyan-500', bg: 'from-blue-50 to-cyan-50' },
                        { l: '论据', v: d.ai_score_evidence, c: 'from-violet-500 to-purple-500', bg: 'from-violet-50 to-purple-50' },
                        { l: '创新', v: d.ai_score_creativity, c: 'from-amber-500 to-orange-500', bg: 'from-amber-50 to-orange-50' },
                      ].map(s => (
                        <div key={s.l} className={`text-center p-3.5 bg-gradient-to-br ${s.bg} rounded-xl border border-gray-100/60`}>
                          <div className={`text-xl font-extrabold bg-gradient-to-r ${s.c} bg-clip-text text-transparent`}>{s.v}</div>
                          <div className="text-[10px] text-slate-500 mt-1 font-semibold uppercase tracking-wider">{s.l}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="card-premium p-16 text-center animate-fade-in">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
                <svg className="w-7 h-7 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                </svg>
              </div>
              <p className="text-lg font-bold text-slate-700 mb-1">暂无辩论记录</p>
              <p className="text-sm text-slate-400">去新闻详情页试试 AI 辩论吧</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
