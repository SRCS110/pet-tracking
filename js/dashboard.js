;(async function init() {
  const user = await requireAuth()
  if (!user) return
  showUserEmail(user)
  wireSignOut()

  document.getElementById('add-client-btn').addEventListener('click', () => {
    openClientForm({ onSaved: load })
  })
  document.getElementById('empty-add-btn').addEventListener('click', () => {
    openClientForm({ onSaved: load })
  })

  await load()

  async function load() {
    document.getElementById('loading').style.display = 'block'
    document.getElementById('empty').style.display = 'none'
    document.getElementById('client-grid').innerHTML = ''

    const { data: clients } = await db
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    const { data: entries } = await db
      .from('time_entries')
      .select('client_id')
      .is('invoice_id', null)
      .eq('billable', true)

    const unbilled = {}
    for (const row of entries || []) {
      unbilled[row.client_id] = (unbilled[row.client_id] || 0) + 1
    }

    document.getElementById('loading').style.display = 'none'

    if (!clients || clients.length === 0) {
      document.getElementById('empty').style.display = 'block'
      return
    }

    const grid = document.getElementById('client-grid')
    grid.innerHTML = clients
      .map((client) => {
        const days = unbilled[client.id] || 0
        return `
        <a class="card" href="client.html?id=${client.id}" style="display:block;">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:0.75rem;">
            <div>
              <h3 class="font-display" style="font-weight:600; margin:0;">${escapeHtml(client.name)}</h3>
              ${client.pet_name ? `<p class="text-muted" style="font-size:0.875rem; margin:0.15rem 0 0;">${escapeHtml(client.pet_name)}</p>` : ''}
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.875rem; margin-bottom:0.25rem;">
            <span class="text-muted">Daily rate</span>
            <span class="font-mono">${currency(client.daily_rate)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.875rem;">
            <span class="text-muted">Unbilled days</span>
            <span class="font-mono" style="color:${days ? 'var(--clay-500)' : 'var(--moss-900)'};">${days}</span>
          </div>
        </a>
      `
      })
      .join('')
  }
})()
