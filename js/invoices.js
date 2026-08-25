;(async function init() {
  const user = await requireAuth()
  if (!user) return
  showUserEmail(user)
  wireSignOut()

  await load()

  async function load() {
    document.getElementById('loading').style.display = 'block'
    document.getElementById('empty').style.display = 'none'
    document.getElementById('table-wrap').style.display = 'none'

    const { data: invoices } = await db
      .from('invoices')
      .select('*, clients(name, pet_name)')
      .order('issued_date', { ascending: false })

    document.getElementById('loading').style.display = 'none'

    if (!invoices || invoices.length === 0) {
      document.getElementById('empty').style.display = 'block'
      return
    }

    document.getElementById('table-wrap').style.display = 'block'
    const rows = document.getElementById('invoice-rows')
    rows.innerHTML = invoices
      .map(
        (inv) => `
      <tr>
        <td class="font-mono">${escapeHtml(inv.invoice_number)}</td>
        <td>${escapeHtml(inv.clients?.name)}${inv.clients?.pet_name ? ` <span class="text-muted">· ${escapeHtml(inv.clients.pet_name)}</span>` : ''}</td>
        <td class="text-muted">${inv.period_start} → ${inv.period_end}</td>
        <td class="font-mono">${inv.days_billed}</td>
        <td class="font-mono">${currency(inv.total)}</td>
        <td><button class="badge badge-${inv.status}" data-toggle="${inv.id}" data-status="${inv.status}">${inv.status}</button></td>
        <td style="text-align:right;"><a href="invoice.html?id=${inv.id}" class="link-muted" style="font-weight:500;">View</a></td>
      </tr>
    `
      )
      .join('')

    rows.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextStatus = btn.dataset.status === 'paid' ? 'unpaid' : 'paid'
        await db.from('invoices').update({ status: nextStatus }).eq('id', btn.dataset.toggle)
        load()
      })
    })
  }
})()
