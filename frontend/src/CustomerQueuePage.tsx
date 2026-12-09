import { useEffect, useState } from 'react'
import { api, ApiError } from './api'
import { CUSTOMER_STATUSES, type Customer } from './customers'

const CATEGORIES = ['Payments', 'Core Banking', 'Portal', 'Integration']
const when = (ts: string) => new Date(ts.replace(' ', 'T')).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** UC-02: the Schema Labs customer queue, newest first. The admin opens a row to set the app category, notes and status. */
export default function CustomerQueuePage() {
  const [rows, setRows] = useState<Customer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Customer | null>(null)

  const load = () => api<Customer[]>('/admin/customers').then(setRows).catch((e) => setError(String(e.message ?? e)))
  useEffect(() => { load() }, [])

  if (error) return <p className="page-error">{error}</p>

  return (
    <section>
      <h2>Schema Labs Customers</h2>
      <table className="customers" aria-label="Schema Labs customers">
        <thead>
          <tr>
            <th>ID</th><th>User name</th><th>Name</th><th>Company web site</th><th>Requirements</th><th>Contact info</th>
            <th>Status</th><th>Created</th><th>Updated</th><th />
          </tr>
        </thead>
        <tbody>
          {rows?.length === 0 && <tr><td className="empty" colSpan={10}>No customers yet. Requests from the front page show up here.</td></tr>}
          {rows?.map((c) => (
            <tr key={c.customer_id}>
              <td>{c.customer_id}</td>
              <td className="code">{c.userName}</td>
              <td>{c.name}</td>
              <td>{c.company_website}</td>
              <td className="clip" title={c.requirements}>{c.requirements}</td>
              <td>{c.contactInfo}</td>
              <td>{c.status}</td>
              <td>{when(c.createddatetimestamp)}</td>
              <td>{when(c.updated_date_timestamp)}</td>
              <td className="row-actions"><button onClick={() => setEditing(c)}>Open</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && <CustomerModal customer={editing} onClose={() => setEditing(null)} onSaved={(c) => { setEditing(c); load() }} />}
    </section>
  )
}

function CustomerModal({ customer, onClose, onSaved }: { customer: Customer; onClose: () => void; onSaved: (c: Customer) => void }) {
  const [category, setCategory] = useState(customer.app_category ?? '')
  const [detailed, setDetailed] = useState(customer.detailed_requirements ?? '')
  const [notes, setNotes] = useState(customer.notes ?? '')
  const [status, setStatus] = useState(customer.status)
  const [serverError, setServerError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save() {
    setServerError(null)
    setSaved(false)
    setBusy(true)
    try {
      const body = JSON.stringify({ app_category: category, detailed_requirements: detailed, notes, status })
      onSaved(await api<Customer>(`/admin/customers/${customer.customer_id}`, { method: 'PUT', body }))
      setSaved(true)
    } catch (e) {
      setServerError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay">
      <div className="modal wide" role="dialog" aria-label={`Customer ${customer.userName}`}>
        <h2>{customer.name} ({customer.userName})</h2>
        <dl className="details">
          <div><dt>Company web site</dt><dd>{customer.company_website}</dd></div>
          <div><dt>Contact info</dt><dd>{customer.contactInfo}</dd></div>
          <div><dt>Requirements</dt><dd>{customer.requirements}</dd></div>
          <div><dt>Created</dt><dd>{when(customer.createddatetimestamp)}</dd></div>
          <div><dt>Updated</dt><dd>{when(customer.updated_date_timestamp)}</dd></div>
        </dl>
        <label>
          App Category
          <input list="app-categories" maxLength={100} value={category} onChange={(e) => setCategory(e.target.value)} />
          <datalist id="app-categories">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <label>
          Detailed Requirements
          <textarea rows={4} value={detailed} onChange={(e) => setDetailed(e.target.value)} />
        </label>
        <label>
          Notes
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {CUSTOMER_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {serverError && <p className="field-error">{serverError}</p>}
        <div className="actions">
          {saved && <span role="status">Saved.</span>}
          <button onClick={onClose}>Close</button>
          <button className="primary" disabled={busy} onClick={save}>Save</button>
        </div>
      </div>
    </div>
  )
}
