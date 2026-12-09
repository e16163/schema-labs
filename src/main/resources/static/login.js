// Posts the admin sign-in with the CSRF header (Spring's SPA CSRF setting), then opens the customer queue.
const form = document.getElementById('signin-form')
const notice = document.getElementById('notice')
const button = form.querySelector('button')
const csrf = () => decodeURIComponent((document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/) || [])[1] || '')

function say(text, bad) {
  notice.textContent = text
  notice.classList.toggle('bad', bad)
  notice.hidden = false
}

const params = new URLSearchParams(location.search)
if (params.has('logout')) say('You have been signed out.', false)
if (params.has('error')) say('Incorrect username or password.', true)

const ready = () => (button.disabled = !form.elements.username.value.trim() || !form.elements.password.value)
form.addEventListener('input', ready)

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  button.disabled = true
  try {
    if (!csrf()) await fetch('api/csrf') // gets the XSRF-TOKEN cookie on a first visit
    const response = await fetch('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-XSRF-TOKEN': csrf() },
      body: new URLSearchParams({ username: form.elements.username.value.trim(), password: form.elements.password.value }),
    })
    if (response.url.includes('error') || !response.ok) {
      say('Incorrect username or password.', true)
      form.elements.password.value = ''
      form.elements.password.focus()
      return
    }
    location.href = 'admin.html'
  } catch {
    say("Couldn't reach the server. Try again.", true)
  } finally {
    ready()
  }
})
