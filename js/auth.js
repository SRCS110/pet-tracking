// Requires supabaseClient.js loaded first.

// Redirects to login.html if there's no active session. Call at the top
// of every protected page, inside an async IIFE, before touching the DOM.
async function requireAuth() {
  const { data } = await db.auth.getSession()
  if (!data.session) {
    window.location.href = 'login.html'
    return null
  }
  return data.session.user
}

async function wireSignOut() {
  const btn = document.getElementById('sign-out')
  if (!btn) return
  btn.addEventListener('click', async () => {
    await db.auth.signOut()
    window.location.href = 'login.html'
  })
}

function showUserEmail(user) {
  const el = document.getElementById('user-email')
  if (el) el.textContent = user.email
}
