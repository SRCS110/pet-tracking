const SERVICE_OPTIONS = [
  'Feeding',
  'Fresh water',
  'Walking',
  'Playtime',
  'Waste cleanup',
  'Brushing & washing',
  'Medication',
  'Overnight stay'
]

function currency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    Number(value || 0)
  )
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str ?? ''
  return div.innerHTML
}
