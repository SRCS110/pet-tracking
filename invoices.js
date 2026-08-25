;(async function init() {
  const user = await requireAuth()
  if (!user) return
  showUserEmail(user)
  wireSignOut()

  await load()

  async function load() {
    document.getElementById('loading').style.display = 'block'
    document.getElementById('empty').style.display = 'none'
    document.getElementById('list-wrap').style.display = 'none'

    const { data: invoices } = await db
      .from('invoices')
      .select('*, clients(name, pet_name)')
      .order('issued_date', { ascending: false })

    document.getElementById('loading').style.display = 'none'

    if (!invoices || invoices.length === 0) {
      document.getElementById('empty').style.display = 'block'
      return
    }

    document.getElementById('list-wrap').style.display = 'block'
    const container = document.getElementById('invoice-cards')
    container.innerHTML = invoices
      .map(
        (inv) => `
      <div class="invoice-card">
        <div class="invoice-card-top">
          <div>
            <div class="font-mono" style="font-weight:600;">${escapeHtml(inv.invoice_number)}</div>
            <div style="font-size:0.9rem;">${escapeHtml(inv.clients?.name)}${inv.clients?.pet_name ? ` <span class="text-muted">· ${escapeHtml(inv.clients.pet_name)}</span>` : ''}</div>
          </div>
          <a href="invoice.html?id=${inv.id}" class="link-muted" style="font-weight:600; min-height:var(--tap); display:flex; align-items:center;">View</a>
        </div>
        <div class="invoice-card-rows">
          <div><span class="label">Period</span></div>
          <div style="text-align:right;">${inv.period_start} → ${inv.period_end}</div>
          <div><span class="label">Days</span></div>
          <div class="font-mono" style="text-align:right;">${inv.days_billed}</div>
          <div><span class="label">Total</span></div>
          <div class="font-mono" style="text-align:right;">${currency(inv.total)}</div>
        </div>
        <div class="invoice-card-actions">
          <button class="badge badge-${inv.status}" data-toggle="${inv.id}" data-status="${inv.status}">${inv.status}</button>
        </div>
      </div>
    `
      )
      .join('')

    container.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextStatus = btn.dataset.status === 'paid' ? 'unpaid' : 'paid'
        await db.from('invoices').update({ status: nextStatus }).eq('id', btn.dataset.toggle)
        load()
      })
    })
  }
})()
