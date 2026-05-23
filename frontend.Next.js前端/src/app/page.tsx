import React from 'react'
import Link from 'next/link'
import { getApiBase } from '@/lib/api'

export const dynamic = 'force-dynamic'

interface NewsItem {
  id: number
  title: string
  summary: string
  source: string
  published_at: string
  tags: { id: number; name: string }[]
}

async function getNews(): Promise<{ items: NewsItem[]; total: number }> {
  try {
    const res = await fetch(`${getApiBase()}/api/news?page=1&size=20`, {
    next: { revalidate: 60 }
  })
  if (!res.ok) return { items: [], total: 0 }
    return res.json()
  } catch {
    return { items: [], total: 0 }
  }
}

const features = [
  {
    title: 'AI 智能伴读',
    desc: '基于大语言模型，自动解读新闻背后的政策含义与科技脉络',
    icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z',
    color: '#4f46e5',
    bg: 'from-indigo-50 to-blue-50',
    accent: 'text-primary',
  },
  {
    title: '深度思辨辩论',
    desc: '与 AI 进行多轮辩论，从逻辑、证据、创新三个维度锻炼批判性思维',
    icon: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
    color: '#dc2626',
    bg: 'from-red-50 to-orange-50',
    accent: 'text-red-500',
    href: '/debate',
  },
  {
    title: '素养画像分析',
    desc: '基于阅读与辩论行为，从知识广度、思考深度等维度生成个人素养雷达图',
    icon: 'M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M12 10.5h.008v.008H12V10.5zm0 3h.008v.008H12V13.5zm0 3h.008v.008H12V16.5z',
    color: '#7c3aed',
    bg: 'from-purple-50 to-violet-50',
    accent: 'text-purple-500',
  },
  {
    title: '政策关联追踪',
    desc: '自动匹配新闻与国家政策的关联关系，帮助理解政策背景与发展方向',
    icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
    color: '#0891b2',
    bg: 'from-cyan-50 to-teal-50',
    accent: 'text-cyan-600',
  },
]

const steps = [
  { num: '01', label: '浏览新闻', desc: '发现前沿科技资讯', icon: 'M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75l2.25-1.313M12 21.75V19.5m0 2.25l-2.25-1.313m0-16.875L12 2.25l2.25 1.313M21 14.25v2.25l-2.25 1.313m-13.5 0L3 16.5v-2.25' },
  { num: '02', label: 'AI 解读', desc: '深度理解政策内涵', icon: 'M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18' },
  { num: '03', label: '思考答题', desc: '检验理解程度', icon: 'M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z' },
  { num: '04', label: 'AI 辩论', desc: '提升思辨能力', href: '/debate', icon: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155' },
  { num: '05', label: '画像生成', desc: '查看能力维度', icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z' },
]

export default async function HomePage() {
  const data = await getNews()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="relative mb-10 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 via-primary to-secondary p-8 sm:p-10 lg:p-12 text-white">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-secondary/10 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 right-1/4 w-24 h-24 bg-accent/10 rounded-full blur-xl" />
        <div className="absolute bottom-8 right-12 w-16 h-16 border border-white/10 rounded-xl rotate-12" />

        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-xs font-medium text-white/90 mb-5 border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                科技前沿 · 实时追踪 · AI 驱动
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mb-3 leading-tight">
                科技政策伴读系统
              </h1>
              <p className="text-base sm:text-lg text-white/65 max-w-lg leading-relaxed mb-6">
                深度阅读新闻，发现国家政策脉络，AI 伴读助你全面提升科技素养
              </p>

              <div className="flex flex-wrap gap-3">
                <a href="#news" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-primary font-semibold text-sm rounded-xl hover:bg-white/90 transition-all duration-200 shadow-lg shadow-black/10 active:scale-[0.97]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>
                  开始阅读
                </a>
                <a href="/profile" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm text-white font-medium text-sm rounded-xl border border-white/15 hover:bg-white/20 transition-all duration-200 active:scale-[0.97]">
                  查看画像
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                </a>
              </div>
            </div>

            <div className="shrink-0 hidden lg:block">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'AI 解读', value: '∞', sub: '智能分析' },
                  { label: '政策库', value: data.total * 2 + '+', sub: '实时关联' },
                  { label: '辩论场', value: '多维', sub: '逻辑·证据·创意' },
                  { label: '画像维', value: '4D', sub: '广度·深度·思辨·活跃' },
                ].map((s, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-extrabold">{s.value}</div>
                    <div className="text-xs text-white/80 font-medium mt-0.5">{s.label}</div>
                    <div className="text-[10px] text-white/40 mt-1">{s.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-10 animate-slide-up">
        {features.map((f, i) => {
          const card = (
            <div key={i} className={`card-premium p-4 lg:p-5 group cursor-pointer relative overflow-hidden`}
              style={{ animationDelay: `${i * 80}ms` }}>
              <div className={`absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-30 blur-xl group-hover:opacity-50 transition-opacity duration-500`} style={{ backgroundColor: f.color }} />
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110 bg-gradient-to-br ${f.bg}`}>
                <svg className={`w-5 h-5 ${f.accent}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-1">{f.title}</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{f.desc}</p>
            </div>
          )
          return f.href ? <Link key={i} href={f.href}>{card}</Link> : card
        })}
      </div>

      <div className="mb-10 animate-slide-up" style={{ animationDelay: '320ms' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-800">使用流程</h2>
            <p className="text-xs text-slate-400 mt-0.5">五步开启你的科技素养之旅</p>
          </div>
        </div>

        <div className="card-premium p-5 lg:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-red-50/40 to-orange-50/30 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />

          <div className="relative z-10">
            <div className="hidden sm:grid grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr_28px_1fr] items-start gap-y-0">
              {steps.map((step, i) => {
                const colors = [
                  { from: '#eef2ff', to: '#e0e7ff', border: '#c7d2fe', numBg: '#4f46e5', iconColor: '#4338ca' },
                  { from: '#ecfdf5', to: '#d1fae5', border: '#a7f3d0', numBg: '#059669', iconColor: '#047857' },
                  { from: '#fff7ed', to: '#ffedd5', border: '#fed7aa', numBg: '#ea580c', iconColor: '#c2410c' },
                  { from: '#fef2f2', to: '#fee2e2', border: '#fecaca', numBg: '#dc2626', iconColor: '#b91c1c' },
                  { from: '#faf5ff', to: '#f3e8ff', border: '#e9d5ff', numBg: '#9333ea', iconColor: '#7e22ce' },
                ]
                const c = colors[i]
                const col = i * 2
                const isLast = i === steps.length - 1
                const stepEl = (
                  <div key={`s-${i}`} className={`flex flex-col items-center justify-self-stretch ${step.href ? 'cursor-pointer group/step' : ''}`} style={{ gridColumn: col + 1 }}>
                    <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center relative mx-auto transition-all duration-300 ${step.href ? 'group-hover/step:scale-105 group-hover/step:shadow-lg' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 lg:w-6 lg:h-6 rounded-full flex items-center justify-center text-[9px] lg:text-[10px] font-black shadow-sm"
                        style={{ backgroundColor: c.numBg, color: '#fff' }}>{step.num}</span>
                      <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" viewBox="0 0 24 24" stroke={c.iconColor} strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d={step.icon} />
                      </svg>
                    </div>
                    <div className="mt-3 text-center px-1">
                      <p className={`text-xs font-bold leading-tight ${step.href ? 'group-hover/step:text-red-500 transition-colors' : 'text-slate-700'}`}>{step.label}</p>
                      <p className="text-[10px] text-slate-400 mt-1 leading-tight">{step.desc}</p>
                    </div>
                  </div>
                )
                const connEl = !isLast ? (
                  <div key={`c-${i}`} className="flex items-center justify-center pt-5 lg:pt-6" style={{ gridColumn: col + 2 }}>
                    <svg className="w-4 h-4 lg:w-5 lg:h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </div>
                ) : null
                return (
                  <React.Fragment key={i}>
                    {step.href ? <Link href={step.href}>{stepEl}</Link> : stepEl}
                    {connEl}
                  </React.Fragment>
                )
              })}
            </div>

            <div className="sm:hidden space-y-2.5">
              {steps.map((step, i) => {
                const colors = [
                  { from: '#eef2ff', to: '#e0e7ff', border: '#c7d2fe', numBg: '#4f46e5', iconColor: '#4338ca' },
                  { from: '#ecfdf5', to: '#d1fae5', border: '#a7f3d0', numBg: '#059669', iconColor: '#047857' },
                  { from: '#fff7ed', to: '#ffedd5', border: '#fed7aa', numBg: '#ea580c', iconColor: '#c2410c' },
                  { from: '#fef2f2', to: '#fee2e2', border: '#fecaca', numBg: '#dc2626', iconColor: '#b91c1c' },
                  { from: '#faf5ff', to: '#f3e8ff', border: '#e9d5ff', numBg: '#9333ea', iconColor: '#7e22ce' },
                ]
                const c = colors[i]
                const isLast = i === steps.length - 1
                const el = (
                  <div key={i}>
                    <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${step.href ? 'cursor-pointer group/step hover:bg-slate-50/80 active:bg-slate-100/60' : ''}`}>
                      <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center relative"
                        style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
                        <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full flex items-center justify-center text-[8px] font-black text-white shadow-sm"
                          style={{ backgroundColor: c.numBg }}>{step.num}</span>
                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke={c.iconColor} strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d={step.icon} />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold leading-tight ${step.href ? 'group-hover/step:text-red-500 transition-colors' : 'text-slate-700'}`}>{step.label}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{step.desc}</p>
                      </div>
                      {step.href && (
                        <svg className="w-3.5 h-3.5 text-slate-300 group-hover/step:text-red-400 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                      )}
                    </div>
                    {!isLast && (
                      <div className="flex justify-center py-0.5">
                        <div className="flex items-center gap-1">
                          <div className="w-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                          <svg className="w-3 h-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                          </svg>
                          <div className="w-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                        </div>
                      </div>
                    )}
                  </div>
                )
                return step.href ? <Link key={i} href={step.href}>{el}</Link> : el
              })}
            </div>
          </div>
        </div>
      </div>

      <div id="news" className="animate-slide-up" style={{ animationDelay: '420ms' }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 rounded-full bg-gradient-to-b from-primary to-secondary" />
            <div>
              <h2 className="text-base font-bold text-slate-800">最新资讯</h2>
              <p className="text-xs text-slate-400 mt-0.5">追踪科技前沿动态</p>
            </div>
          </div>
          {data.items.length > 0 && (
            <span className="px-3 py-1 bg-primary-50 text-primary-600 text-xs font-semibold rounded-lg border border-primary-100/50">
              共 {data.total} 条
            </span>
          )}
        </div>

        {data.items.length === 0 ? (
          <div className="card-premium p-16 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-700 mb-1">暂无新闻数据</p>
            <p className="text-sm text-slate-400">请先启动后端服务并导入测试数据</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.items.map((news, idx) => {
              const tagColors: Record<string, { bg: string; text: string; border: string }> = {
                '人工智能': { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
                '芯片半导体': { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
                '新能源': { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
                '航天航空': { bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-100' },
                '量子计算': { bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-100' },
                '生物技术': { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-100' },
                '5G/6G通信': { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-100' },
                '机器人': { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' },
                '材料科学': { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
                '数字经济': { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100' },
              }
              const primaryTag = news.tags[0]
              const tc = primaryTag ? tagColors[primaryTag.name] || { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' } : { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' }
              const gradients = [
                'from-indigo-500/10 to-purple-500/5',
                'from-emerald-500/10 to-teal-500/5',
                'from-sky-500/10 to-blue-500/5',
                'from-rose-500/10 to-pink-500/5',
                'from-amber-500/10 to-orange-500/5',
                'from-violet-500/10 to-fuchsia-500/5',
              ]
              const gradient = gradients[idx % gradients.length]

              return (
                <Link key={news.id} href={`/news/${news.id}`}
                  className="card-premium block group animate-slide-up overflow-hidden"
                  style={{ animationDelay: `${idx * 50}ms` }}>
                  <div className={`h-2 bg-gradient-to-r ${gradient}`} />
                  <div className="p-5">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {news.tags.slice(0, 2).map(tag => {
                        const c = tagColors[tag.name] || { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100' }
                        return (
                          <span key={tag.id} className={`px-2 py-0.5 ${c.bg} ${c.text} text-[10px] font-semibold rounded-md ${c.border} border`}>
                            {tag.name}
                          </span>
                        )
                      })}
                    </div>
                    <h2 className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors duration-200 line-clamp-2 mb-2 leading-snug min-h-[2.5rem]">
                      {news.title}
                    </h2>
                    <p className="text-xs text-slate-500 line-clamp-3 mb-3 leading-relaxed min-h-[3.25rem]">{news.summary}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                          </svg>
                          {news.source}
                        </span>
                        <span>{new Date(news.published_at).toLocaleDateString('zh-CN')}</span>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
