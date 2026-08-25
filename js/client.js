;(async function init() {
  const user = await requireAuth()
  if (!user) return
  showUserEmail(user)
  wireSignOut()

  const params = new URLSearchParams(window.location.search)
  const clientId = params.get('id')
  if (!clientId) {
    window.location.href = 'index.html'
    return
  }

  let client = null
  let entries = []
  const selected = new Set()

  document.getElementById('entry-date').value = todayISO()
  document.getElementById('service-chips').innerHTML = SERVICE_OPTIONS.map(
    (s) => `<button type="button" class="chip" data-service="${escapeHtml(s)}">${escapeHtml(s)}</button>`
  ).join('')

  const selectedServices = new Set()
  document.getElementById('service-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-service]')
    if (!btn) return
    const service = btn.dataset.service
    if (selectedServices.has(service)) {
      selectedServices.delete(service)
      btn.classList.remove('selected')
    } else {
      selectedServices.add(service)
      btn.classList.add('selected')
    }
  })

  document.getElementById('edit-client-btn').addEventListener('click', () => {
    openClientForm({ initial: client, onSaved: load })
  })

  document.getElementById('entry-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const submitBtn = document.getElementById('entry-submit')
    const errorEl = document.getElementById('entry-error')
    submitBtn.disabled = true
    submitBtn.textContent = 'Saving…'

    const {
      data: { user: authUser }
    } = await db.auth.getUser()

    const { error } = await db.from('time_entries').insert({
      owner_id: authUser.id,
      client_id: clientId,
      entry_date: document.getElementById('entry-date').value,
      services: Array.from(selectedServices),
      notes: document.getElementById('entry-notes').value || null,
      billable: true
    })

    submitBtn.disabled = false
    submitBtn.textContent = 'Add day'

    if (error) {
      errorEl.textContent = error.message
      errorEl.style.display = 'block'
      return
    }
    errorEl.style.display = 'none'
    selectedServices.clear()
    document.querySelectorAll('#service-chips .chip').forEach((b) => b.classList.remove('selected'))
    document.getElementById('entry-notes').value = ''
    await load()
  })

  document.getElementById('generate-invoice-btn').addEventListener('click', generateInvoice)

  await load()

  async function load() {
    const { data: clientRow } = await db.from('clients').select('*').eq('id', clientId).single()
    const { data: entryRows } = await db
      .from('time_entries')
      .select('*')
      .eq('client_id', clientId)
      .is('invoice_id', null)
      .eq('billable', true)
      .order('entry_date', { ascending: true })

    client = clientRow
    entries = entryRows || []
    selected.clear()
    entries.forEach((e) => selected.add(e.id))

    renderClient()
    renderEntries()

    document.getElementById('client-loading').style.display = 'none'
    document.getElementById('client-content').style.display = 'block'
  }

  function renderClient() {
    document.getElementById('client-name').textContent = client.name
    document.getElementById('client-pet').textContent = client.pet_name || ''
    document.getElementById('client-notes').textContent = client.pet_notes || ''
    document.getElementById('client-rate').textContent = currency(client.daily_rate)
  }

  function renderEntries() {
    const list = document.getElementById('entries-list')
    const emptyEl = document.getElementById('entries-empty')
    const daysBilled = selected.size
    const total = daysBilled * Number(client.daily_rate || 0)

    document.getElementById('unbilled-summary').textContent =
      `${daysBilled} × ${currency(client.daily_rate)} = ${currency(total)}`

    if (entries.length === 0) {
      emptyEl.style.display = 'block'
      list.innerHTML = ''
    } else {
      emptyEl.style.display = 'none'
      list.innerHTML = entries
        .map(
          (entry) => `
        <li style="padding:0.6rem 0; border-top:1px solid var(--moss-50); display:flex; gap:0.75rem; align-items:flex-start;">
          <input type="checkbox" data-entry="${entry.id}" ${selected.has(entry.id) ? 'checked' : ''} style="margin-top:0.15rem; width:22px; height:22px; min-height:0; accent-color:var(--moss-700); flex-shrink:0;" />
          <div style="flex:1;">
            <div style="font-size:0.875rem; font-weight:500;">${formatDate(entry.entry_date)}</div>
            ${entry.services?.length ? `<div class="text-muted" style="font-size:0.75rem;">${escapeHtml(entry.services.join(', '))}</div>` : ''}
            ${entry.notes ? `<div class="text-muted" style="font-size:0.75rem; font-style:italic;">${escapeHtml(entry.notes)}</div>` : ''}
          </div>
        </li>
      `
        )
        .join('')

      list.querySelectorAll('[data-entry]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const id = cb.dataset.entry
          cb.checked ? selected.add(id) : selected.delete(id)
          renderEntries()
        })
      })
    }

    const genBtn = document.getElementById('generate-invoice-btn')
    genBtn.disabled = daysBilled === 0
    genBtn.textContent = `Generate invoice for ${daysBilled} day${daysBilled === 1 ? '' : 's'}`
  }

  async function generateInvoice() {
    const selectedEntries = entries.filter((e) => selected.has(e.id))
    if (!selectedEntries.length) return

    const btn = document.getElementById('generate-invoice-btn')
    const errorEl = document.getElementById('invoice-error')
    btn.disabled = true
    btn.textContent = 'Generating…'

    const {
      data: { user: authUser }
    } = await db.auth.getUser()

    const { count } = await db.from('invoices').select('id', { count: 'exact', head: true })
    const invoiceNumber = `INV-${String((count || 0) + 1).padStart(4, '0')}`

    const dates = selectedEntries.map((e) => e.entry_date).sort()
    const allServices = Array.from(new Set(selectedEntries.flatMap((e) => e.services || [])))
    const daysBilled = selectedEntries.length
    const total = daysBilled * Number(client.daily_rate || 0)

    const { data: invoice, error: invoiceError } = await db
      .from('invoices')
      .insert({
        owner_id: authUser.id,
        client_id: client.id,
        invoice_number: invoiceNumber,
        period_start: dates[0],
        period_end: dates[dates.length - 1],
        days_billed: daysBilled,
        daily_rate: client.daily_rate,
        total,
        service_description: allServices.join(', ') || 'Pet care services',
        status: 'unpaid'
      })
      .select()
      .single()

    if (invoiceError) {
      errorEl.textContent = invoiceError.message
      errorEl.style.display = 'block'
      btn.disabled = false
      renderEntries()
      return
    }

    const { error: linkError } = await db
      .from('time_entries')
      .update({ invoice_id: invoice.id })
      .in('id', selectedEntries.map((e) => e.id))

    if (linkError) {
      errorEl.textContent = linkError.message
      errorEl.style.display = 'block'
      btn.disabled = false
      renderEntries()
      return
    }

    window.location.href = `invoice.html?id=${invoice.id}`
  }
})()
