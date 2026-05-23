'use client'
import { useState, useEffect } from 'react'
import { apiGet, getUserId } from '@/lib/api'

interface ProfileData {
  user_id: number
  dimensions: Record<string, number>
  level: string
  suggestions: string[]
}

function RadarChart({ dimensions }: { dimensions: Record<string, number> }) {
  const labels = Object.keys(dimensions)
  const values = Object.values(dimensions)
  const size = 240
  const center = size / 2
  const radius = size / 2 - 40
  const angleStep = (2 * Math.PI) / labels.length

  function getPoint(index: number, value: number) {
    const angle = angleStep * index - Math.PI / 2
    const r = (radius * value) / 100
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) }
  }

  const points = values.map((v, i) => getPoint(i, v))
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'

  return (
    <svg width={size} height={size} className="mx-auto">
      <defs>
        <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="radarStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <filter id="radarGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {[20, 40, 60, 80, 100].map(level => (
        <polygon key={level} points={values.map((_, i) => {
          const p = getPoint(i, level); return `${p.x},${p.y}`
        }).join(' ')} fill="none" stroke="#e8ecf4" strokeWidth={0.5} />
      ))}
      {labels.map((_, i) => {
        const p = getPoint(i, 100)
        return <line key={i} x1={center} y1={center} x2={p.x} y2={p.y} stroke="#e8ecf4" strokeWidth={0.5} />
      })}
      <path d={pathD} fill="url(#radarFill)" stroke="url(#radarStroke)" strokeWidth={2.5} strokeLinejoin="round" filter="url(#radarGlow)" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={5.5} fill="#fff" stroke="#4f46e5" strokeWidth={2.5} />
          <circle cx={p.x} cy={p.y} r={2.5} fill="#4f46e5" />
        </g>
      ))}
      {labels.map((label, i) => {
        const p = getPoint(i, 130)
        return <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
          className="text-[11px] fill-slate-500 font-semibold">{label}</text>
      })}
    </svg>
  )
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const uid = getUserId() || 1
    apiGet<ProfileData>(`/api/users/${uid}/profile`).then(setProfile).catch(() => null).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fade-in">
      <div className="w-12 h-12 mx-auto mb-5 rounded-full border-[3px] border-primary/15 border-t-primary animate-spin" />
      <p className="text-slate-400 text-sm font-medium">正在加载画像数据...</p>
    </div>
  )

  if (!profile) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fade-in">
      <div className="card-premium p-16">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
          <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
        </div>
        <p className="text-lg font-bold text-slate-800 mb-1">无法加载数据</p>
        <p className="text-sm text-slate-400">请先启动后端服务</p>
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Hero Banner */}
      <div className="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 via-indigo-800 to-violet-900 p-8 sm:p-10 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary/10 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-accent/10 rounded-full blur-xl" />
        <div className="relative z-10 flex items-center gap-5">
          <div className="shrink-0 w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-glow">
            <span className="text-3xl font-extrabold tracking-tight">{profile.level[0]}</span>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-xs font-semibold text-white/90 mb-3 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
              AI 驱动分析
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">我的科技素养画像</h1>
            <p className="text-white/60 text-sm">基于阅读与辩论行为智能生成 · 实时更新</p>
          </div>
          <div className="ml-auto hidden sm:block">
            <div className="text-right">
              <div className="text-4xl font-extrabold bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">{profile.level}</div>
              <div className="text-xs text-white/50 mt-1 font-medium uppercase tracking-wider">当前等级</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-5 gap-6 animate-slide-up">
        {/* Radar Chart - takes more space */}
        <div className="lg:col-span-3 card-premium p-6 sm:p-8 group">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-100 to-purple-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">四维能力雷达图</h2>
              <p className="text-xs text-slate-400 mt-0.5">综合能力可视化分析</p>
            </div>
          </div>
          <RadarChart dimensions={profile.dimensions} />
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {Object.entries(profile.dimensions).map(([key, val]) => (
              <div key={key} className="flex justify-between items-center px-4 py-2.5 bg-gradient-to-r from-slate-50/80 to-white rounded-xl border border-gray-100/80 text-xs group-hover:border-primary-200 hover:bg-primary-50/30 transition-all duration-300 cursor-default">
                <span className="text-slate-500 font-semibold">{key}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-700" style={{ width: `${val}%` }} />
                  </div>
                  <span className="font-bold text-primary min-w-[28px] text-right">{val}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions Card */}
        <div className="lg:col-span-2 card-premium p-6 sm:p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
              </svg>
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">AI 提升建议</h2>
              <p className="text-xs text-slate-400 mt-0.5">个性化成长路径</p>
            </div>
          </div>
          <ul className="space-y-3 flex-1">
            {profile.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600 p-3.5 bg-gradient-to-r from-amber-50/60 to-transparent rounded-xl border-l-[3px] border-amber-300 hover:border-amber-400 hover:bg-amber-50/80 transition-all duration-300 group">
                <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white text-[11px] font-bold flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200">
                  {i + 1}
                </span>
                <span className="leading-relaxed group-hover:text-slate-800 transition-colors">{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="mt-8 text-center animate-slide-up" style={{ animationDelay: '350ms' }}>
        <a href="/" className="btn-secondary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          返回首页继续阅读
        </a>
      </div>
    </div>
  )
}
