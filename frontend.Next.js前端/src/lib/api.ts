export const BASE = process.env.NEXT_PUBLIC_API_URL || `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:8000`

const SERVER_URL = process.env.BACKEND_URL || 'http://localhost:8000'

const TIMEOUTS: Record<string, number> = {
  default: 15000,
  ai: 120000,
}

function getTimeout(path: string): number {
  if (path.includes('/ai/') || path.includes('/debates')) return TIMEOUTS.ai
  return TIMEOUTS.default
}

export function getApiBase(): string {
  if (typeof window === 'undefined') return SERVER_URL
  return ''
}

function getBaseUrl(): string {
  if (typeof window === 'undefined') return SERVER_URL
  return ''
}

export function getHeaders(): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' }
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

function fetchWithTimeout(url: string, options: RequestInit & { timeout?: number } = {}): Promise<Response> {
  const timeout = options.timeout || 15000
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer))
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetchWithTimeout(`${getBaseUrl()}${path}`, { headers: getHeaders(), timeout: getTimeout(path) })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return res.json()
}

export async function apiPost<T>(path: string, body?: any): Promise<T> {
  const res = await fetchWithTimeout(`${getBaseUrl()}${path}`, {
    method: 'POST',
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
    timeout: getTimeout(path),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || `API Error: ${res.status}`)
  }
  return res.json()
}

export async function apiPut<T>(path: string, body?: any): Promise<T> {
  const res = await fetchWithTimeout(`${getBaseUrl()}${path}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
    timeout: getTimeout(path),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || `API Error: ${res.status}`)
  }
  return res.json()
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetchWithTimeout(`${getBaseUrl()}${path}`, {
    method: 'DELETE',
    headers: getHeaders(),
    timeout: getTimeout(path),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || `API Error: ${res.status}`)
  }
  return res.json()
}

export function getUserId(): number | null {
  if (typeof window === 'undefined') return null
  const id = localStorage.getItem('user_id')
  return id ? parseInt(id) : null
}

export function getUsername(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('username')
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem('token')
}
