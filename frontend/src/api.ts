const BASE = `${import.meta.env.BASE_URL}api`

/** The GitHub Pages build (VITE_DEMO=1) has no server: the API runs in the browser (src/demo). */
export const DEMO = import.meta.env.VITE_DEMO === '1'

/** The demo's admin sign-in, shown on the sign-in page there */
/** The demo admin. Only the password's SHA-256 is in the bundle, so the page source doesn't show it. */
export const DEMO_ADMIN = { username: 'admin', passwordSha256: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9' }

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

/** Spring Security puts the CSRF token in this cookie; writes must echo it back in a header. */
function csrfToken(): string {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ''
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers)
  if (init.method && init.method !== 'GET') {
    if (!csrfToken()) await fetch(`${BASE}/csrf`) // a first visit has no XSRF-TOKEN cookie yet
    headers.set('X-XSRF-TOKEN', csrfToken())
  }
  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(res.status, body?.error ?? `Request failed (HTTP ${res.status})`)
  }
  return res
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (DEMO) return (await import('./demo/server')).demoApi<T>(path, init)
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  return (await send(path, { ...init, headers })).json()
}

/** The admin sign-in posts a form, as Spring Security's form login expects. */
export async function login(username: string, password: string): Promise<void> {
  if (DEMO) return (await import('./demo/server')).demoLogin(username, password)
  await send('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password }),
  })
}

export async function logout(): Promise<void> {
  if (DEMO) return (await import('./demo/server')).demoLogout()
  await send('/logout', { method: 'POST' })
}
