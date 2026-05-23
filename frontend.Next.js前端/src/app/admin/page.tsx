'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api'

type Tab = 'stats' | 'news' | 'policies' | 'tags' | 'users'

interface NewsItem { id: number; title: string; summary: string; source: string; created_at: string }
interface PolicyItem { id: number; title: string; category: string; issuing_authority: string; created_at: string }
interface TagItem { id: number; name: string; category: string }
interface UserItem { id: number; username: string; role: string; created_at: string }

export default function AdminPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('stats')
  const [stats, setStats] = useState<Record<string, number>>({})
  const [newsList, setNewsList] = useState<NewsItem[]>([])
  const [policyList, setPolicyList] = useState<PolicyItem[]>([])
  const [tagList, setTagList] = useState<TagItem[]>([])
  const [userList, setUserList] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errMsg, setErrMsg] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formContent, setFormContent] = useState('')
  const [formSource, setFormSource] = useState('')
  const [formCategory, setFormCategory] = useState('其他')
  const [tagName, setTagName] = useState('')
  const [tagCat, setTagCat] = useState('前沿技术')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { setErrMsg('请先登录'); setLoading(false); return }
    loadAll()
  }, [])

  async function loadAll() {
    setLoading(true); setErrMsg('')
    try {
      await Promise.all([loadStats(), loadNews(), loadPolicies(), loadTags(), loadUsers()])
    } catch (e: any) {
      const msg = e.message || ''
      if (msg.includes('403') || msg.includes('Forbidden')) {
        setErrMsg('权限不足：当前账号不是管理员。请使用管理员账号（test_student / 123456）登录')
      } else if (msg.includes('401')) {
        setErrMsg('登录已过期，请重新登录')
      } else {
        setErrMsg(msg || '加载失败，请检查后端服务是否启动')
      }
    } finally { setLoading(false) }
  }

  async function loadStats() { try { const d = await apiGet<any>('/api/admin/stats'); setStats(d) } catch (e: any) { throw new Error(`统计: ${e.message}`) } }
  async function loadNews() { try { const d = await apiGet<any>('/api/admin/news'); setNewsList(d.items || []) } catch (e: any) { throw new Error(`新闻: ${e.message}`) } }
  async function loadPolicies() { try { const d = await apiGet<any>('/api/admin/policies'); setPolicyList(d.items || []) } catch (e: any) { throw new Error(`政策: ${e.message}`) } }
  async function loadTags() { try { const d = await apiGet<any>('/api/admin/tags'); setTagList(d.data || []) } catch (e: any) { throw new Error(`标签: ${e.message}`) } }
  async function loadUsers() { try { const d = await apiGet<any>('/api/admin/users'); setUserList(d.items || []) } catch (e: any) { throw new Error(`用户: ${e.message}`) } }

  async function handleAddNews() {
    if (!formTitle.trim()) return
    setSaving(true); setMsg('')
    try {
      await apiPost('/api/admin/news', { title: formTitle, content: formContent, summary: formContent.slice(0, 100), source: formSource })
      setMsg('添加成功'); setShowForm(false); setFormTitle(''); setFormContent(''); setFormSource('')
      loadStats(); loadNews()
    } catch (e: any) { setMsg('错误: ' + e.message) } finally { setSaving(false) }
  }

  async function handleAddPolicy() {
    if (!formTitle.trim()) return
    setSaving(true); setMsg('')
    try {
      await apiPost('/api/admin/policies', { title: formTitle, content: formContent, category: formCategory, issuing_authority: formSource })
      setMsg('添加成功'); setShowForm(false); setFormTitle(''); setFormContent('')
      loadStats(); loadPolicies()
    } catch (e: any) { setMsg('错误: ' + e.message) } finally { setSaving(false) }
  }

  async function handleAddTag() {
    if (!tagName.trim()) return
    setSaving(true); setMsg('')
    try {
      await apiPost('/api/admin/tags', { name: tagName, category: tagCat })
      setMsg('添加成功'); setTagName('')
      loadTags()
    } catch (e: any) { setMsg('错误: ' + e.message) } finally { setSaving(false) }
  }

  async function handleDelete(type: string, id: number) {
    if (!confirm('确定删除？')) return
    try {
      await apiDelete(`/api/admin/${type}/${id}`)
      setMsg('删除成功')
      if (type === 'news') loadNews(); else if (type === 'policies') loadPolicies(); else if (type === 'tags') loadTags()
      loadStats()
    } catch (e: any) { setMsg('删除失败: ' + e.message) }
  }

  async function toggleRole(userId: number, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    try {
      await apiPut(`/api/admin/users/${userId}/role`, { role: newRole })
      setMsg(`已将角色修改为 ${newRole}`)
      loadUsers()
    } catch (e: any) { setMsg('操作失败: ' + e.message) }
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'stats', label: '数据概览', icon: '📊' },
    { key: 'news', label: '新闻管理', icon: '📰' },
    { key: 'policies', label: '政策管理', icon: '📋' },
    { key: 'tags', label: '标签管理', icon: '🏷️' },
    { key: 'users', label: '用户管理', icon: '👥' },
  ]

  if (errMsg && !localStorage.getItem('token')) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
          <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">需要登录</h2>
        <p className="text-slate-500 mb-4 text-sm">{errMsg}</p>
        <div className="bg-gradient-to-r from-accent-50 to-amber-50 border border-accent-200/50 text-slate-700 text-sm p-3.5 rounded-xl mb-6 font-medium">
          管理员账号：test_student / 123456
        </div>
        <button onClick={() => router.push('/login')} className="btn-primary">去登录</button>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">管理后台</h1>
          <p className="text-sm text-slate-400 mt-1">系统数据管理与内容维护</p>
        </div>
        <button onClick={loadAll} disabled={loading} className="btn-secondary !px-4 !py-2 text-sm inline-flex items-center gap-1.5">
          <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
          {loading ? '加载中...' : '刷新'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/60 backdrop-blur rounded-xl border border-gray-100/80 shadow-card mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium whitespace-nowrap rounded-lg transition-all duration-200 ${
              tab === t.key
                ? 'bg-white text-primary shadow-sm border border-gray-100/80'
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {msg && (
        <div className={`mb-4 flex items-center gap-2.5 p-3.5 text-sm rounded-xl animate-fade-in ${
          msg.includes('错误') || msg.includes('失败')
            ? 'bg-red-50 border border-red-200/50 text-red-600'
            : 'bg-emerald-50 border border-emerald-200/50 text-emerald-700'
        }`}>
          <span>{msg.includes('错误') ? '✕' : '✓'}</span><span>{msg}</span>
        </div>
      )}
      {errMsg && !loading && (
        <div className="mb-4 flex items-center gap-2.5 bg-amber-50 border border-amber-200/50 text-amber-700 text-sm p-3.5 rounded-xl animate-fade-in">
          <span>⚠</span><span>{errMsg}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card-premium p-20 text-center">
          <div className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          <p className="text-slate-400 text-sm">正在加载数据...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* Stats Dashboard */}
          {tab === 'stats' && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-slide-up">
              {[
                { label: '用户数', value: stats.users ?? 0, color: 'from-blue-500 to-cyan-500', icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z' },
                { label: '新闻数', value: stats.news ?? 0, color: 'from-indigo-500 to-violet-500', icon: 'M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z' },
                { label: '政策数', value: stats.policies ?? 0, color: 'from-violet-500 to-purple-500', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
                { label: '辩论数', value: stats.debates ?? 0, color: 'from-pink-500 to-rose-500', icon: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155' },
                { label: '阅读记录', value: stats.reading_records ?? 0, color: 'from-amber-500 to-orange-500', icon: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25' },
              ].map(s => (
                <div key={s.label} className="card-premium p-5 group cursor-default">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d={s.icon} /></svg>
                    </div>
                  </div>
                  <div className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>{s.value}</div>
                  <div className="text-xs text-slate-400 mt-1 font-medium">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* News */}
          {tab === 'news' && (
            <div className="space-y-4 animate-slide-up">
              <button onClick={() => { setShowForm(!showForm); setMsg('') }} className="btn-primary text-sm inline-flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                添加新闻
              </button>
              {showForm && (
                <div className="card-premium p-5 space-y-3">
                  <input placeholder="标题" value={formTitle} onChange={e => setFormTitle(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
                  <textarea placeholder="内容" rows={3} value={formContent} onChange={e => setFormContent(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none" />
                  <input placeholder="来源" value={formSource} onChange={e => setFormSource(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
                  <button onClick={handleAddNews} disabled={saving} className="btn-primary text-sm">{saving ? '保存中...' : '保存'}</button>
                </div>
              )}
              <div className="card-premium overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-100"><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">标题</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">来源</th><th className="px-5 py-3.5 w-24"></th></tr></thead>
                  <tbody>{newsList.length > 0 ? newsList.map(n => (<tr key={n.id} className="border-b border-gray-50 last:border-0 hover:bg-slate-50/30 transition-colors"><td className="px-5 py-3.5 font-medium text-slate-700">{n.title}</td><td className="px-5 py-3.5 text-slate-400 text-xs">{n.source}</td><td className="px-5 py-3.5"><button onClick={() => handleDelete('news', n.id)} className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium">删除</button></td></tr>)) : <tr><td colSpan={3} className="px-5 py-12 text-center text-slate-400">暂无新闻，点击上方按钮添加</td></tr>}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* Policies */}
          {tab === 'policies' && (
            <div className="space-y-4 animate-slide-up">
              <button onClick={() => { setShowForm(!showForm); setMsg('') }} className="!bg-gradient-to-r !from-secondary !to-secondary-700 !text-white px-5 py-2.5 text-sm font-medium rounded-xl hover:!shadow-glow transition-all duration-300 active:scale-[0.97] inline-flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                添加政策
              </button>
              {showForm && (
                <div className="card-premium p-5 space-y-3">
                  <input placeholder="政策标题" value={formTitle} onChange={e => setFormTitle(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none transition-all" />
                  <textarea placeholder="政策内容" rows={4} value={formContent} onChange={e => setFormContent(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none transition-all resize-none" />
                  <div className="flex gap-3">
                    <input placeholder="发布机构" value={formSource} onChange={e => setFormSource(e.target.value)} className="flex-1 px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none transition-all" />
                    <select value={formCategory} onChange={e => setFormCategory(e.target.value)} className="px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none transition-all">
                      {['指导意见','法律法规','规划纲要','通知公告','其他'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <button onClick={handleAddPolicy} disabled={saving} className="!bg-gradient-to-r !from-secondary !to-secondary-700 !text-white px-5 py-2.5 text-sm font-medium rounded-xl hover:!shadow-glow transition-all duration-300 active:scale-[0.97] disabled:opacity-50">{saving ? '保存中...' : '保存'}</button>
                </div>
              )}
              <div className="card-premium overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-100"><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">标题</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">分类</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">发布机构</th><th className="px-5 py-3.5 w-24"></th></tr></thead>
                  <tbody>{policyList.length > 0 ? policyList.map(p => (<tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-slate-50/30 transition-colors"><td className="px-5 py-3.5 font-medium text-slate-700">{p.title}</td><td className="px-5 py-3.5"><span className="px-2.5 py-1 bg-violet-50 text-violet-600 text-xs font-medium rounded-md">{p.category}</span></td><td className="px-5 py-3.5 text-slate-400 text-xs">{p.issuing_authority}</td><td className="px-5 py-3.5"><button onClick={() => handleDelete('policies', p.id)} className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium">删除</button></td></tr>)) : <tr><td colSpan={4} className="px-5 py-12 text-center text-slate-400">暂无政策，点击上方按钮添加</td></tr>}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tags */}
          {tab === 'tags' && (
            <div className="space-y-4 animate-slide-up">
              <div className="card-premium p-5">
                <div className="flex gap-3 items-end flex-wrap">
                  <div><label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">标签名</label><input value={tagName} onChange={e => setTagName(e.target.value)} placeholder="如：人工智能" className="px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm w-44 focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all" /></div>
                  <div><label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">分类</label><select value={tagCat} onChange={e => setTagCat(e.target.value)} className="px-4 py-2.5 bg-slate-50/80 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"><option>前沿技术</option><option>绿色科技</option><option>基础设施</option><option>智能制造</option><option>基础研究</option><option>产业应用</option><option>生命科学</option></select></div>
                  <button onClick={handleAddTag} disabled={!tagName.trim() || saving} className="!bg-gradient-to-r !from-accent-500 !to-accent-600 !text-white px-5 py-2.5 text-sm font-medium rounded-xl hover:!shadow-glow transition-all duration-300 active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100">{saving ? '...' : '+ 添加'}</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {tagList.length > 0 ? tagList.map(t => (
                  <span key={t.id} className="inline-flex items-center gap-2 px-4 py-2 card-premium !rounded-full !py-2 group cursor-default">
                    <span className="font-medium text-slate-700 text-sm">{t.name}</span>
                    <span className="text-[11px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{t.category}</span>
                    <button onClick={() => handleDelete('tags', t.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-200 text-sm leading-none">×</button>
                  </span>
                )) : <div className="card-premium p-8 text-center text-slate-400 text-sm w-full">暂无标签，输入标签名后点击添加</div>}
              </div>
            </div>
          )}

          {/* Users */}
          {tab === 'users' && (
            <div className="card-premium overflow-hidden animate-slide-up">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-100"><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">ID</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">用户名</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">角色</th><th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">注册时间</th><th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">操作</th></tr></thead>
                <tbody>{userList.length > 0 ? userList.map(u => (<tr key={u.id} className="border-b border-gray-50 last:border-0 hover:bg-slate-50/30 transition-colors"><td className="px-5 py-3.5 text-slate-400 font-mono text-xs">{u.id}</td><td className="px-5 py-3.5"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-100 to-purple-100 flex items-center justify-center text-xs font-bold text-primary">{u.username[0]?.toUpperCase()}</div><span className="font-medium text-slate-700">{u.username}</span></div></td><td className="px-5 py-3.5"><span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-md ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>{u.role === 'admin' ? '管理员' : '普通用户'}</span></td><td className="px-5 py-3.5 text-slate-400 text-xs hidden sm:table-cell">{new Date(u.created_at).toLocaleDateString()}</td><td className="px-5 py-3.5 text-right"><button onClick={() => toggleRole(u.id, u.role)} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-primary/30 hover:text-primary transition-all duration-200">{u.role === 'admin' ? '降为用户' : '设为管理员'}</button></td></tr>)) : <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400">暂无用户</td></tr>}</tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
