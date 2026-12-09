// The GitHub Pages demo has no server: this answers the same API (CustomerController) in the browser and keeps its
// state in sessionStorage, so closing the tab resets it.
import { ApiError, DEMO_ADMIN } from '../api'
import { CUSTOMER_STATUSES, customerHandle, intakeErrors, type Customer } from '../customers'

const KEY = 'schema-labs-demo-1'
type State = { signedIn: boolean; customers: Customer[] } // customers newest last
type Body = Record<string, unknown>

const load = (): State => JSON.parse(sessionStorage.getItem(KEY) ?? 'null') ?? { signedIn: false, customers: [] }
const save = (s: State) => sessionStorage.setItem(KEY, JSON.stringify(s))
const fail = (status: number, message: string): never => { throw new ApiError(status, message) }

// Local time, as MySQL's CURRENT_TIMESTAMP gives it
const localNow = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19)

export async function demoApi<T>(path: string, init: RequestInit): Promise<T> {
  const s = load()
  const method = init.method ?? 'GET'
  const body: Body = init.body ? JSON.parse(String(init.body)) : {}
  let result: unknown
  if (path === '/intake' && method === 'POST') result = intake(s, body)
  else if (path === '/me') result = s.signedIn ? { username: DEMO_ADMIN.username } : fail(401, 'Sign in first.')
  else if (path.startsWith('/admin/customers')) result = s.signedIn ? customers(s, method, path, body) : fail(401, 'Sign in first.')
  else fail(404, 'Not found.')
  save(s)
  return result as T
}

export async function demoLogin(username: string, password: string): Promise<void> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
  if (username !== DEMO_ADMIN.username || hex !== DEMO_ADMIN.passwordSha256) fail(401, 'Wrong user name or password.')
  save({ ...load(), signedIn: true })
}

export async function demoLogout(): Promise<void> {
  save({ ...load(), signedIn: false })
}

function intake(s: State, body: Body) {
  const f = Object.fromEntries(['name', 'company_website', 'requirements', 'contactInfo'].map((k) => [k, String(body[k] ?? '').trim()]))
  const first = Object.values(intakeErrors(f))[0]
  if (first) fail(400, first)
  let userName = ''
  do userName = `${customerHandle(f.name)}-${1000 + Math.floor(Math.random() * 9000)}`
  while (s.customers.some((c) => c.userName === userName))
  const now = localNow()
  s.customers.push({ customer_id: s.customers.length + 1, userName, name: f.name, company_website: f.company_website,
    requirements: f.requirements, contactInfo: f.contactInfo, app_category: null, detailed_requirements: null, notes: null,
    status: 'Pending', createddatetimestamp: now, updated_date_timestamp: now })
  return { userName }
}

function customers(s: State, method: string, path: string, body: Body) {
  if (method === 'GET') return [...s.customers].reverse()
  const one = s.customers.find((c) => c.customer_id === Number(path.split('/').pop())) ?? fail(404, 'No such customer.')
  const text = (k: string) => String(body[k] ?? '').trim() || null
  const category = text('app_category')
  if (category && category.length > 100) fail(400, 'Keep the app category to 100 characters.')
  if (!CUSTOMER_STATUSES.includes(String(body.status))) fail(400, 'Choose a status.')
  Object.assign(one, { app_category: category, detailed_requirements: text('detailed_requirements'), notes: text('notes'),
    status: String(body.status), updated_date_timestamp: localNow() })
  return one
}
