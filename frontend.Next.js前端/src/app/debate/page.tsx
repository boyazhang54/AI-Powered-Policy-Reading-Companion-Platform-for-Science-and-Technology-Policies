'use client'
import { useState, useRef, useEffect } from 'react'
import { apiPost, apiGet, apiPut } from '@/lib/api'

interface DebateMsg { role: string; content: string; created_at?: string }

const SUGGESTED_TOPICS = [
  { topic: '人工智能是否会取代大部分人类工作？', stance: '我认为AI不会完全取代人类工作，而是会改变工作形态' },
  { topic: '科技发展是否应该受到伦理约束？', stance: '科技发展必须在伦理框架内进行，否则可能带来灾难性后果' },
  { topic: '量子计算对网络安全意味着什么？', stance: '量子计算将彻底改变现有的加密体系，需要提前布局' },
  { topic: '基因编辑技术应该如何规范？', stance: '基因编辑需要严格的国际监管，防止滥用' },
  { topic: '太空探索的资源投入是否值得？', stance: '太空探索虽然昂贵，但对人类长远发展至关重要' },
  { topic: '自动驾驶技术的安全责任如何划分？', stance: '应该建立人机共同责任的分级责任体系' },
]

export default function DebatePage() {
  const [phase, setPhase] = useState<'topic' | 'chatting' | 'ended'>('topic')
  const [debateTopic, setDebateTopic] = useState('')
  const [debateStance, setDebateStance] = useState('')
  const [starting, setStarting] = useState(false)
  const [currentDebateId, setCurrentDebateId] = useState<number | null>(null)
  const [messages, setMessages] = useState<DebateMsg[]>([])
  const [inputText, setInputText] = useState('')
  const [sending, setSending] = useState(false)
  const [ending, setEnding] = useState(false)
  const [scores, setScores] = useState<{ logic: number; evidence: number; creativity: number } | null>(null)
  const [summary, setSummary] = useState('')
  const [historyList, setHistoryList] = useState<any[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const chatEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadHistory()
  }, [])

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  async function loadHistory() {
    setLoadingHistory(true)
    try {
      const d = await apiGet<any>('/api/me/debate-history')
      setHistoryList((d.data || d.items || []).slice(0, 5))
    } catch {}
    setLoadingHistory(false)
  }

  async function startDebate() {
    if (!debateTopic.trim()) return
    setStarting(true)
    try {
      const data = await apiPost<any>('/api/debates', {
        topic: debateTopic.trim(),
        stance: debateStance.trim(),
      })
      setCurrentDebateId(data.id)
      setMessages(data.messages || [])
      setPhase('chatting')
    } catch (e: any) {
      alert(e.message || '启动辩论失败，请检查后端服务')
    } finally {
      setStarting(false)
    }
  }

  async function sendReply() {
    if (!inputText.trim() || !currentDebateId) return
    const text = inputText.trim()
    setInputText('')
    setSending(true)
    try {
      const data = await apiPost<any>(`/api/debates/${currentDebateId}/messages`, { content: text })
      setMessages(prev => [...prev, { role: 'user', content: text }, { role: 'assistant', content: data.content }])
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'user', content: text }, { role: 'assistant', content: '回复失败：' + (e.message || '未知错误') }])
    } finally {
      setSending(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  async function endDebate() {
    if (!currentDebateId) return
    setEnding(true)
    try {
      const data = await apiPut<any>(`/api/debates/${currentDebateId}/end`, {})
      setScores(data.scores || null)
      setSummary(data.summary || '')
      setPhase('ended')
    } catch (e: any) {
      alert(e.message || '结束辩论失败')
    } finally {
      setEnding(false)
    }
  }

  function resetDebate() {
    setPhase('topic')
    setCurrentDebateId(null)
    setMessages([])
    setScores(null)
    setSummary('')
    setDebateTopic('')
    setDebateStance('')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="relative mb-6 overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-red-900 via-red-700 to-orange-600 p-5 sm:p-8 lg:p-10 text-white">
        <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-32 sm:w-40 h-32 sm:h-40 bg-orange-400/10 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 left-1/3 w-16 sm:w-20 h-16 sm:h-20 bg-yellow-300/10 rounded-full blur-xl" />

        <div className="relative z-10 flex items-center gap-3 sm:gap-4">
          <div className="shrink-0 w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight mb-0.5">AI 辩论场</h1>
            <p className="text-white/60 text-xs sm:text-sm max-w-sm sm:max-w-md leading-relaxed">
              选择科技话题表达观点，与 AI 多轮深度思辨。辩论结束后从逻辑、证据、创新三维度评分。
            </p>
          </div>
        </div>
      </div>

      {phase === 'topic' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 animate-fade-in">
          <div className="card-premium p-5 sm:p-6 lg:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center text-red-500">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                </svg>
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-800">选择或输入辩论话题</h2>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">从推荐话题中选择，或自定义你的话题</p>
              </div>
            </div>

            <div className="grid gap-2 mb-5">
              {SUGGESTED_TOPICS.map((item, i) => (
                <button key={i}
                  onClick={() => { setDebateTopic(item.topic); setDebateStance(item.stance) }}
                  className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-200 group ${
                    debateTopic === item.topic
                      ? 'border-red-200 bg-red-50/70 shadow-sm'
                      : 'border-gray-100 hover:border-red-100 hover:bg-slate-50/60'
                  }`}>
                  <div className="flex items-start gap-3">
                    <div className={`shrink-0 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all duration-200 ${
                      debateTopic === item.topic ? 'border-red-500 bg-red-500' : 'border-gray-300 group-hover:border-red-300'
                    }`}>
                      {debateTopic === item.topic && (
                        <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold ${debateTopic === item.topic ? 'text-red-700' : 'text-slate-700 group-hover:text-slate-900'}`}>
                        {item.topic}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{item.stance}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-gray-100">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">自定义话题（可选）</label>
              <input type="text"
                value={debateTopic}
                onChange={e => setDebateTopic(e.target.value)}
                placeholder="输入你想辩论的科技话题..."
                className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-400 outline-none transition-all duration-200 placeholder:text-slate-300"
              />
              <textarea value={debateStance} onChange={e => setDebateStance(e.target.value)}
                placeholder="输入你的初始观点立场（可选，留空则直接以话题开始）"
                rows={3}
                className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-400 outline-none transition-all duration-200 resize-none placeholder:text-slate-300"
              />
            </div>

            <button onClick={startDebate} disabled={!debateTopic.trim() || starting}
              className="w-full mt-5 py-3 sm:py-3.5 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-xs sm:text-sm rounded-xl hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2">
              {starting ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25"/><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75"/></svg>
                  AI 正在准备辩论场...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                  开始辩论
                </>
              )}
            </button>
          </div>

          <div className="space-y-4">
            <div className="card-premium p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center text-primary">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-800">辩论规则</h3>
                  <p className="text-[10px] text-slate-400">了解如何获得高分</p>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: '逻辑性', desc: '论证严密、层次清晰', score: '40分', color: '#4f46e5', icon: 'M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5' },
                  { label: '证据力', desc: '数据支撑、案例详实', score: '35分', color: '#0891b2', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
                  { label: '创新性', desc: '视角独特、观点新颖', score: '25分', color: '#f59e0b', icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z' },
                ].map((rule, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50/60">
                    <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: rule.color + '10' }}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={rule.color} strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d={rule.icon} />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">{rule.label}</span>
                        <span className="text-[10px] font-black" style={{ color: rule.color }}>{rule.score}</span>
                      </div>
                      <p className="text-[10px] text-slate-400">{rule.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {historyList.length > 0 && (
              <div className="card-premium p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-600">历史记录</h3>
                </div>
                <div className="space-y-1.5">
                  {historyList.map((h: any) => (
                    <div key={h.id} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50/60 hover:bg-slate-50 transition-colors">
                      <div className="shrink-0 w-7 h-7 rounded-md bg-red-50 flex items-center justify-center text-red-400">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-700 truncate">{h.topic}</p>
                        <p className="text-[10px] text-slate-400">{new Date(h.created_at).toLocaleString('zh-CN')}</p>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                        h.status === 'ended' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        {h.status === 'ended' ? '已结束' : '进行中'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {(phase === 'chatting' || phase === 'ended') && (
        <div className="card-premium overflow-hidden animate-fade-in flex flex-col" style={{ minHeight: 'calc(100vh - 180px)' }}>
          <div className="bg-gradient-to-r from-red-50 to-orange-50 px-4 sm:px-5 py-3 border-b border-red-100/50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button onClick={() => phase === 'chatting' ? resetDebate() : null}
                className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${phase === 'chatting' ? 'hover:bg-red-100/50 cursor-pointer' : ''} transition-colors`}
                title="返回话题选择">
                <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-soft shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{debateTopic}</p>
                <p className="text-[10px] sm:text-[11px] text-slate-400">AI 辩论场 · {messages.length > 0 ? `${Math.ceil(messages.length / 2)} 轮对话` : '准备中'}</p>
              </div>
            </div>
            {phase === 'chatting' && (
              <button onClick={endDebate} disabled={ending}
                className="shrink-0 px-3 sm:px-4 py-1.5 bg-white text-red-500 text-[11px] sm:text-xs font-bold rounded-lg border border-red-200 hover:bg-red-50 transition-all duration-200 active:scale-95 disabled:opacity-50 ml-2">
                {ending ? '评分中...' : '结束辩论'}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 sm:space-y-4 bg-gradient-to-b from-white to-slate-50/30" style={{ maxHeight: phase === 'ended' ? 'none' : '55vh' }}>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-slate-500 mb-1">AI 正在准备开场发言...</p>
                <p className="text-xs text-slate-400">稍等片刻，辩论即将开始</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className={`max-w-[85%] sm:max-w-[78%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                  <div className={`flex items-end gap-1.5 sm:gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-primary to-secondary text-white'
                        : 'bg-gradient-to-br from-red-500 to-orange-500 text-white'
                    }`}>
                      {msg.role === 'user' ? (
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                      ) : (
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" /></svg>
                      )}
                    </div>
                    <div className={`rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-primary to-primary-600 text-white rounded-tr-sm'
                        : 'bg-white border border-gray-100 shadow-card rounded-tl-sm text-slate-700'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 shadow-card rounded-xl sm:rounded-2xl rounded-tl-sm px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-400">AI 思考中...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {phase === 'chatting' && (
            <div className="p-3 sm:p-4 border-t border-gray-100 bg-white/50 shrink-0">
              <div className="flex gap-2">
                <input ref={inputRef} type="text" value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendReply()}
                  placeholder="输入你的反驳或补充观点，按 Enter 发送..."
                  className="flex-1 px-3.5 sm:px-4 py-2.5 sm:py-3 bg-slate-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-400 outline-none transition-all duration-200 placeholder:text-slate-300"
                  disabled={sending}
                />
                <button onClick={sendReply} disabled={!inputText.trim() || sending}
                  className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-medium text-xs sm:text-sm rounded-xl hover:shadow-lg hover:shadow-red-500/20 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:active:scale-100">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
                </button>
              </div>
              <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1.5 sm:mt-2 text-center">提示：用事实、数据、案例支撑观点 · AI 从逻辑·证据·创新三维度评估</p>
            </div>
          )}

          {phase === 'ended' && scores && (
            <div className="p-4 sm:p-5 border-t border-gray-100 space-y-4 sm:space-y-5 shrink-0 overflow-y-auto">
              <div className="text-center pb-3 sm:pb-4 border-b border-gray-100">
                <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 bg-emerald-50 rounded-full text-emerald-600 text-[11px] sm:text-xs font-bold mb-2 sm:mb-3">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  辩论已结束
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-800">辩论评分报告</h3>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { label: '逻辑性', score: scores.logic, max: 40, color: '#4f46e5', icon: 'M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5' },
                  { label: '证据力', score: scores.evidence, max: 35, color: '#0891b2', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
                  { label: '创新性', score: scores.creativity, max: 25, color: '#f59e0b', icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z' },
                ].map((dim, i) => {
                  const pct = Math.round((dim.score / dim.max) * 100)
                  return (
                    <div key={i} className="card-premium p-3 sm:p-4 !rounded-xl text-center">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 mx-auto rounded-xl flex items-center justify-center mb-1.5 sm:mb-2" style={{ backgroundColor: dim.color + '12' }}>
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke={dim.color} strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d={dim.icon} />
                        </svg>
                      </div>
                      <div className="text-base sm:text-lg font-extrabold" style={{ color: dim.color }}>{dim.score}</div>
                      <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium">{dim.label}</div>
                      <div className="mt-1.5 sm:mt-2 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: dim.color }} />
                      </div>
                      <div className="text-[9px] sm:text-[10px] text-slate-400 mt-1">{pct}% / 满分{dim.max}</div>
                    </div>
                  )
                })}
              </div>

              {summary && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-3 sm:p-4 border border-amber-100/50">
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                    </svg>
                    <div>
                      <p className="text-[11px] sm:text-xs font-bold text-amber-700 mb-0.5 sm:mb-1">AI 总评</p>
                      <p className="text-xs sm:text-sm text-amber-800/80 leading-relaxed">{summary}</p>
                    </div>
                  </div>
                </div>
              )}

              <button onClick={resetDebate}
                className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-slate-700 to-slate-800 text-white font-medium text-xs sm:text-sm rounded-xl hover:bg-slate-800 transition-all duration-200 active:scale-[0.98]">
                开始新一轮辩论
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
