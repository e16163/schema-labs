const BASE = `${import.meta.env.BASE_URL}api`

/** The GitHub Pages build (VITE_DEMO=1) has no server: the API runs in the browser (src/demo). */
export const DEMO = import.meta.env.VITE_DEMO === '1'

/** The demo's admin sign-in, shown on the sign-in page there */
/** The demo admin. Only the password's SHA-256 is in the bundle, so the page source doesn't show it. */
export const DEMO_ADMIN = { username: 'kd', passwordSha256: 'f873e715aec3ddc8bb9375228b712aa8908933b3fbc8840c8b05eb41269dd568' }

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
