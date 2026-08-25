;(async function init() {
  const user = await requireAuth()
  if (!user) return
  showUserEmail(user)
  wireSignOut()

  document.getElementById('print-btn').addEventListener('click', () => window.print())

  const params = new URLSearchParams(window.location.search)
  const invoiceId = params.get('id')
  if (!invoiceId) {
    window.location.href = 'invoices.html'
    return
  }

  const { data: invoice } = await db.from('invoices').select('*').eq('id', invoiceId).single()
  if (!invoice) {
    window.location.href = 'invoices.html'
    return
  }

  const { data: client } = await db.from('clients').select('*').eq('id', invoice.client_id).single()
  const { data: entries } = await db
    .from('time_entries')
    .select('*')
    .eq('invoice_id', invoiceId)
    .order('entry_date', { ascending: true })

  document.getElementById('inv-number').textContent = invoice.invoice_number
  document.getElementById('bill-name').textContent = client.name
  document.getElementById('bill-pet').textContent = client.pet_name ? `Pet: ${client.pet_name}` : ''
  document.getElementById('bill-email').textContent = client.email || ''
  document.getElementById('inv-issued').textContent = `Issued ${invoice.issued_date}`
  document.getElementById('inv-period').textContent = `Period ${invoice.period_start} – ${invoice.period_end}`
  document.getElementById('inv-status').textContent = invoice.status

  document.getElementById('entry-rows').innerHTML = (entries || [])
    .map(
      (entry) => `
      <tr>
        <td style="white-space:nowrap;">${entry.entry_date}</td>
        <td class="text-muted">${entry.services?.length ? escapeHtml(entry.services.join(', ')) : escapeHtml(invoice.service_description)}</td>
      </tr>
    `
    )
    .join('')

  document.getElementById('sum-days').textContent = invoice.days_billed
  document.getElementById('sum-rate').textContent = currency(invoice.daily_rate)
  document.getElementById('sum-total').textContent = currency(invoice.total)

  document.getElementById('loading').style.display = 'none'
  document.getElementById('sheet').style.display = 'block'
  document.getElementById('print-btn').style.display = 'block'
})()
