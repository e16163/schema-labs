// UC-02: lists schemaLabsCustomers, and saves the admin-only fields and status of the selected customer.
const queue = document.getElementById('queue')
const editor = document.getElementById('editor')
const form = document.getElementById('edit-form')
let customers = []
let selected = null

const csrf = () => (document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/) || [])[1] || ''
const when = (t) => (t ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '')
const short = (t) => (t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '')
const cell = (text, className) => {
  const td = document.createElement('td')
  td.textContent = text ?? ''
  if (className) td.className = className
  return td
}

async function load() {
  const response = await fetch('api/admin/customers')
  if (response.redirected || !response.ok) {
    document.getElementById('load-error').textContent = "The customer queue didn't load. Sign in again and reload the page."
    return
  }
  customers = await response.json()
  queue.replaceChildren(...customers.map((c) => {
    const tr = document.createElement('tr')
    tr.tabIndex = 0
    tr.className = c.customer_id === selected ? 'selected' : ''
    const status = cell(c.status)
    status.innerHTML = ''
    const badge = document.createElement('span')
    badge.className = `badge ${c.status.toLowerCase().replace(/[^a-z]+/g, '-')}`
    badge.textContent = c.status
    status.append(badge)
    tr.append(cell(c.customer_id), cell(c.userName, 'mono'), cell(c.name), cell(c.company_website), cell(c.requirements, 'clip'),
      cell(c.contactInfo), status, cell(short(c.createddatetimestamp)), cell(short(c.updated_date_timestamp)))
    tr.addEventListener('click', () => open(c.customer_id))
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(c.customer_id) })
    return tr
  }))
  document.getElementById('empty').hidden = customers.length > 0
  document.getElementById('count').textContent = customers.length ? String(customers.length) : ''
}

function open(id) {
  selected = id
  const c = customers.find((x) => x.customer_id === id)
  document.getElementById('editor-title').textContent = `${c.name} (${c.userName})`
  const facts = [['Customer ID', c.customer_id], ['Company web site', c.company_website], ['Contact info', c.contactInfo],
    ['Requirements', c.requirements], ['Created', when(c.createddatetimestamp)], ['Updated', when(c.updated_date_timestamp)]]
  document.getElementById('facts').replaceChildren(...facts.flatMap(([k, v]) => {
    const dt = document.createElement('dt')
    dt.textContent = k
    const dd = document.createElement('dd')
    dd.textContent = v
    return [dt, dd]
  }))
  for (const f of ['app_category', 'detailed_requirements', 'notes']) form.elements[f].value = c[f] ?? ''
  form.elements.status.value = c.status
  for (const el of ['save-error', 'saved']) document.getElementById(el).textContent = ''
  form.querySelectorAll('.error[data-for]').forEach((e) => (e.textContent = ''))
  for (const row of queue.children) row.classList.toggle('selected', row.firstChild.textContent === String(id))
  if (!editor.open) editor.showModal()
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const body = Object.fromEntries(['app_category', 'detailed_requirements', 'notes', 'status'].map((f) => [f, form.elements[f].value]))
  form.querySelectorAll('.error[data-for]').forEach((e) => (e.textContent = ''))
  document.getElementById('save-error').textContent = ''
  document.getElementById('saved').textContent = ''
  const button = form.querySelector('button[type="submit"]')
  button.disabled = true
  try {
    const response = await fetch(`api/admin/customers/${selected}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(csrf()) }, body: JSON.stringify(body),
    })
    const result = await response.json().catch(() => ({}))
    if (response.status === 400 && result.errors) {
      for (const [f, m] of Object.entries(result.errors)) {
        const target = form.querySelector(`[data-for="${f}"]`)
        if (target) target.textContent = m
      }
      return
    }
    if (!response.ok) throw new Error()
    await load()
    open(selected)
    document.getElementById('saved').textContent = 'Saved.'
  } catch {
    document.getElementById('save-error').textContent = "The changes didn't save. Sign in again and try once more."
  } finally {
    button.disabled = false
  }
})

const closeEditor = () => editor.close()
document.getElementById('close').addEventListener('click', closeEditor)
document.getElementById('cancel').addEventListener('click', closeEditor)
editor.addEventListener('close', () => {
  selected = null
  for (const row of queue.children) row.classList.remove('selected')
})

// Spring's SPA CSRF setting takes the cookie's token in a header, so sign-out posts with fetch rather than a form
document.getElementById('signout').addEventListener('click', async () => {
  await fetch('logout', { method: 'POST', headers: { 'X-XSRF-TOKEN': decodeURIComponent(csrf()) } })
  location.href = 'login.html?logout'
})

load()
