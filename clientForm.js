// Renders an add/edit client modal into #modal-root.
// onSaved(client) is called after a successful insert/update.
function openClientForm({ initial, onSaved }) {
  const root = document.getElementById('modal-root')
  const isEdit = Boolean(initial?.id)

  root.innerHTML = `
    <div class="modal-backdrop" id="cf-backdrop">
      <div class="modal">
        <h2 class="font-display" style="font-size:1.1rem; font-weight:600; margin:0 0 1rem;">
          ${isEdit ? 'Edit client' : 'Add client'}
        </h2>
        <form id="cf-form">
          <div class="field">
            <label for="cf-name">Client name</label>
            <input id="cf-name" required value="${escapeHtml(initial?.name)}" />
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
            <div class="field">
              <label for="cf-email">Email</label>
              <input id="cf-email" type="email" value="${escapeHtml(initial?.email)}" />
            </div>
            <div class="field">
              <label for="cf-phone">Phone</label>
              <input id="cf-phone" value="${escapeHtml(initial?.phone)}" />
            </div>
          </div>
          <div class="field">
            <label for="cf-pet">Pet name</label>
            <input id="cf-pet" value="${escapeHtml(initial?.pet_name)}" />
          </div>
          <div class="field">
            <label for="cf-notes">Pet notes (breed, feeding, meds)</label>
            <textarea id="cf-notes" rows="2">${escapeHtml(initial?.pet_notes)}</textarea>
          </div>
          <div class="field">
            <label for="cf-rate">Daily rate (USD)</label>
            <input id="cf-rate" type="number" step="0.01" min="0" required value="${initial?.daily_rate ?? ''}" />
          </div>
          <p class="text-error" id="cf-error" style="display:none;"></p>
          <div style="display:flex; gap:0.5rem; padding-top:0.5rem;">
            <button type="button" id="cf-cancel" class="btn btn-ghost" style="flex:1; border:1px solid var(--moss-100);">Cancel</button>
            <button type="submit" id="cf-save" class="btn btn-primary" style="flex:1;">Save</button>
          </div>
        </form>
      </div>
    </div>
  `

  const close = () => { root.innerHTML = '' }
  document.getElementById('cf-cancel').addEventListener('click', close)
  document.getElementById('cf-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'cf-backdrop') close()
  })

  document.getElementById('cf-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const saveBtn = document.getElementById('cf-save')
    const errorEl = document.getElementById('cf-error')
    saveBtn.disabled = true
    saveBtn.textContent = 'Saving…'

    const {
      data: { user }
    } = await db.auth.getUser()

    const payload = {
      name: document.getElementById('cf-name').value,
      email: document.getElementById('cf-email').value || null,
      phone: document.getElementById('cf-phone').value || null,
      pet_name: document.getElementById('cf-pet').value || null,
      pet_notes: document.getElementById('cf-notes').value || null,
      daily_rate: Number(document.getElementById('cf-rate').value || 0),
      owner_id: user.id
    }

    const query = isEdit
      ? db.from('clients').update(payload).eq('id', initial.id)
      : db.from('clients').insert(payload)

    const { error } = await query
    saveBtn.disabled = false
    saveBtn.textContent = 'Save'

    if (error) {
      errorEl.textContent = error.message
      errorEl.style.display = 'block'
      return
    }
    close()
    onSaved()
  })
}
