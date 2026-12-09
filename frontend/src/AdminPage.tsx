import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError, DEMO, DEMO_ADMIN, login, logout } from './api'
import CustomerQueuePage from './CustomerQueuePage'
import './schemalabs.css'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

/** UC-02: the Schema Labs Admin page. It asks for the admin sign-in, then shows the customer queue. */
export default function AdminPage() {
  const [user, setUser] = useState<string | null | undefined>(undefined) // undefined while checking
  useEffect(() => {
    api<{ username: string }>('/me').then((me) => setUser(me.username), () => setUser(null))
  }, [])

  async function signOut() {
    await logout()
    setUser(null)
  }

  return (
    <div className="sl">
      <header className="sl-nav">
        <a className="sl-brand" href="#"><img src={asset('schema-labs-logo.png')} alt="" />schema labs</a>
        <div className="sl-nav-actions">
          {user && <span className="sl-muted">Signed in as {user}</span>}
          {user && <button className="sl-link" onClick={signOut}>Sign out</button>}
        </div>
      </header>
      <main className="sl-admin">
        {user === null && <SignIn onSignedIn={setUser} />}
        {user && <CustomerQueuePage />}
      </main>
    </div>
  )
}

function SignIn({ onSignedIn }: { onSignedIn: (user: string) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(username, password)
      onSignedIn(username)
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Wrong user name or password.' : 'Sign-in failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="sl-signin" onSubmit={submit}>
      <h1>Schema Labs Admin</h1>
      {DEMO && <p className="sl-muted">Demo sign-in: {DEMO_ADMIN.username} / {DEMO_ADMIN.password}</p>}
      <div className="sl-fields">
        <label className="sl-field">
          User name
          <input name="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="sl-field">
          Password
          <input name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
      </div>
      {error && <p className="sl-error" role="alert">{error}</p>}
      <button className="sl-button" type="submit" disabled={busy}>Sign in</button>
    </form>
  )
}
