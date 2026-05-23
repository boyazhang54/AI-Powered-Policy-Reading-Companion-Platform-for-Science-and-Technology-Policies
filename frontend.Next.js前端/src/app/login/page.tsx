'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiPost } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!username.trim() || !password.trim()) return
    setLoading(true)
    setError('')
    try {
      const url = isLogin ? '/api/auth/login' : '/api/auth/register'
      const data = await apiPost<any>(url, { username, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user_id', String(data.user_id))
      localStorage.setItem('username', data.username)
      window.dispatchEvent(new Event('auth-change'))
      router.push('/')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 -left-32 w-80 h-80 bg-primary/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-secondary/8 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md animate-fade-in">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-glow mb-5">
            <span className="text-white text-xl font-bold">P</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">PolicyReader</h1>
          <p className="text-slate-500 mt-1.5 text-sm">{isLogin ? '欢迎回来，继续你的科技素养之旅' : '加入我们，开启 AI 伴读体验'}</p>
        </div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-card-hover border border-white/60 p-8 space-y-5">
          {/* Tab switcher */}
          <div className="flex p-1 bg-slate-100/80 rounded-xl">
            {[{ key: true, label: '登录' }, { key: false, label: '注册' }].map(t => (
              <button
                key={String(t.key)}
                onClick={() => { setIsLogin(t.key); setError('') }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isLogin === t.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200/50 text-red-600 text-sm px-4 py-3 rounded-xl animate-fade-in">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">用户名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="输入用户名"
              className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all duration-200 placeholder:text-slate-300"
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">密码</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="输入密码（至少4位）"
              className="w-full px-4 py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all duration-200 placeholder:text-slate-300"
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!username.trim() || !password.trim() || loading}
            className="w-full btn-primary py-3 text-base"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25"/><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75"/></svg>
                处理中...
              </span>
            ) : isLogin ? '登 录' : '注 册'}
          </button>

          <p className="text-center text-xs text-slate-400 pt-1 leading-relaxed">
            登录后可保存阅读记录、辩论历史和个人画像数据
          </p>
        </div>
      </div>
    </div>
  )
}
