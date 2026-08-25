let mode = 'signin'

const form = document.getElementById('auth-form')
const errorEl = document.getElementById('error')
const submitBtn = document.getElementById('submit-btn')
const toggleBtn = document.getElementById('toggle-mode')
const modeTitle = document.getElementById('mode-title')
const modeSubtitle = document.getElementById('mode-subtitle')

// If already signed in, skip straight to the app.
db.auth.getSession().then(({ data }) => {
  if (data.session) window.location.href = 'index.html'
})

toggleBtn.addEventListener('click', () => {
  mode = mode === 'signin' ? 'signup' : 'signin'
  submitBtn.textContent = mode === 'signin' ? 'Sign in' : 'Create account'
  toggleBtn.textContent =
    mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'
  modeTitle.textContent = mode === 'signin' ? 'Sign in' : 'Create your account'
  modeSubtitle.textContent =
    mode === 'signin'
      ? 'Log billable days and send invoices.'
      : 'One account per business — set it up once.'
  errorEl.style.display = 'none'
})

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  errorEl.style.display = 'none'
  submitBtn.disabled = true
  submitBtn.textContent = 'Please wait…'

  const email = document.getElementById('email').value
  const password = document.getElementById('password').value

  const { error } =
    mode === 'signin'
      ? await db.auth.signInWithPassword({ email, password })
      : await db.auth.signUp({ email, password })

  submitBtn.disabled = false

  if (error) {
    errorEl.textContent = error.message
    errorEl.style.display = 'block'
    submitBtn.textContent = mode === 'signin' ? 'Sign in' : 'Create account'
    return
  }

  if (mode === 'signup') {
    errorEl.style.color = 'var(--moss-700)'
    errorEl.textContent = 'Account created. Check your inbox to confirm, then sign in.'
    errorEl.style.display = 'block'
    toggleBtn.click()
    return
  }

  window.location.href = 'index.html'
})
