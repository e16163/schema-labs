import { useState, type CSSProperties, type FormEvent } from 'react'
import { api, ApiError } from './api'
import { intakeErrors } from './customers'
import HeroDemo from './HeroDemo'
import './schemalabs.css'

const FIELDS = ['name', 'company_website', 'requirements', 'contactInfo'] as const
const EMPTY = { name: '', company_website: '', requirements: '', contactInfo: '' }
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

/** The ACH Payments Demo, the product this page shows */
const ACH_DEMO = 'https://e16163.github.io/ACH-Payments/'

/** The front page: Schema Labs, the company behind the ACH Payments Demo, and UC-01's intake form. */
export default function SchemaLabsPage() {
  const [form, setForm] = useState<Record<string, string>>(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)
  const [emailedTo, setEmailedTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors(({ [field]: _, ...rest }) => rest)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    const found = intakeErrors(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const res = await api<{ userName: string; emailedTo?: string }>('/intake', { method: 'POST', body: JSON.stringify(form) })
      setUserName(res.userName)
      setEmailedTo(res.emailedTo ?? null)
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  // The App routes on the URL hash, so this scrolls instead of linking to #intake
  const toForm = () => {
    document.getElementById('intake')?.scrollIntoView({ behavior: 'smooth' })
    document.querySelector<HTMLInputElement>('.sl-intake input[name=name]')?.focus({ preventScroll: true })
  }
  const props = (name: typeof FIELDS[number]) => ({
    name,
    value: form[name],
    'aria-invalid': !!errors[name],
    onChange: (e: { target: { value: string } }) => set(name, e.target.value),
  })
  const error = (name: string) => errors[name] && <span className="sl-error">{errors[name]}</span>

  return (
    <div className="sl">
      <header className="sl-nav">
        <a className="sl-brand" href="#"><img src={asset('schema-labs-logo.png')} alt="" />schema labs</a>
        <div className="sl-nav-actions">
          <a href="#/about">About</a>
          <a href="#/admin">Sign in</a>
          <a className="sl-button small" href={ACH_DEMO}>See the ACH demo</a>
        </div>
      </header>

      <main>
        <section className="sl-hero">
          <h1>Get Your Enterprise Applications Developed and Deployed Within Weeks.</h1>
          <p className="sl-sub">We build your first enterprise application in 2 weeks, free, and hand it over on GitHub.</p>
          <form className="sl-start" onSubmit={(e) => { e.preventDefault(); toForm() }}>
            <input type="email" aria-label="Your work email" placeholder="What's your work email?" autoComplete="email"
              value={form.contactInfo} onChange={(e) => set('contactInfo', e.target.value)} />
            <button className="sl-button" type="submit">Start your request</button>
          </form>
        </section>

        <div className="sl-panel" role="img" aria-label="The ACH Payments Demo processing today's FedACH file"
          style={{ '--art': `url(${asset('schema-labs-render.webp')})` } as CSSProperties}>
          <HeroDemo />
        </div>

        <section className="sl-intake" id="intake">
          <div>
            <h2>Tell us what to build</h2>
            <p className="sl-sub">We call you within 24 hours.</p>
          </div>
          <div>
            {userName ? (
              <p className="sl-confirmation" role="status">
                Your user name is {userName}. We will review the info that you entered. We will give you a call within 24 hours.
                {emailedTo && ` We sent a copy to ${emailedTo}.`}
              </p>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="sl-fields">
                  <label className="sl-field">
                    Your name
                    <input {...props('name')} maxLength={150} autoComplete="name" />
                    {error('name')}
                  </label>
                  <label className="sl-field">
                    Your company web site
                    <input {...props('company_website')} maxLength={255} placeholder="example.com" autoComplete="url" />
                    {error('company_website')}
                  </label>
                  <label className="sl-field">
                    Summary of Requirements for the Enterprise Application
                    <textarea {...props('requirements')} rows={4} maxLength={10000} />
                    {error('requirements')}
                  </label>
                  <label className="sl-field">
                    Contact info (email and/or cell)
                    <input {...props('contactInfo')} maxLength={255} autoComplete="email" />
                    {error('contactInfo')}
                  </label>
                </div>
                {formError && <p className="sl-error" role="alert">{formError}</p>}
                <button className="sl-button" type="submit" disabled={busy}>Submit</button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="sl-foot">
        <span>© 2026 Schema Labs</span>
        <a href="#/about">About Schema Labs</a>
      </footer>
    </div>
  )
}
