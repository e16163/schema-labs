// UC-01: checks the four required fields, posts them, and shows the userName the server generated.
const form = document.getElementById('intake-form')
const FIELDS = {
  name: 'Enter your name.',
  company_website: 'Enter your company web site.',
  requirements: 'Enter a summary of your requirements.',
  contactInfo: 'Enter your email or cell number.',
}

function showErrors(errors) {
  for (const field of Object.keys(FIELDS)) {
    const message = errors[field] || ''
    form.querySelector(`[data-for="${field}"]`).textContent = message
    form.elements[field].classList.toggle('invalid', !!message)
    form.elements[field].setAttribute('aria-invalid', message ? 'true' : 'false')
  }
  const first = Object.keys(FIELDS).find((f) => errors[f])
  if (first) form.elements[first].focus()
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const body = Object.fromEntries(Object.keys(FIELDS).map((f) => [f, form.elements[f].value.trim()]))
  const missing = Object.fromEntries(Object.entries(FIELDS).filter(([f]) => !body[f]))
  showErrors(missing)
  document.getElementById('form-error').textContent = ''
  if (Object.keys(missing).length) return

  const button = form.querySelector('button')
  button.disabled = true
  try {
    const response = await fetch('api/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const result = await response.json().catch(() => ({}))
    if (response.status === 400 && result.errors) return showErrors(result.errors)
    if (!response.ok) throw new Error()
    form.hidden = true
    const confirmation = document.getElementById('confirmation')
    confirmation.textContent = `Your user name is ${result.userName}. We will review the info that you entered. We will give you a call within 24 hours.`
    confirmation.hidden = false
  } catch {
    document.getElementById('form-error').textContent = "Your request didn't go through. Please try again."
  } finally {
    button.disabled = false
  }
})

// Clears a field's error as soon as it has a value
form.addEventListener('input', (event) => {
  const field = event.target.name
  if (field in FIELDS && event.target.value.trim()) {
    form.querySelector(`[data-for="${field}"]`).textContent = ''
    event.target.classList.remove('invalid')
    event.target.setAttribute('aria-invalid', 'false')
  }
})
