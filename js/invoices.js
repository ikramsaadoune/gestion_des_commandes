let invoices = []
const INVOICES_STORAGE_KEY = "invoices::local"
let currentPage = 1
const itemsPerPage = 10
let sortColumn = "id"
let sortDirection = "asc"
let deleteInvoiceId = null

function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount)
}
function formatDate(date) {
  return new Date(date).toLocaleDateString("fr-FR")
}
function showToast(message, type = "success") {
  const toast = document.createElement("div")
  toast.className = `toast align-items-center text-bg-${type} border-0`
  toast.role = "alert"
  toast.ariaLive = "assertive"
  toast.ariaAtomic = "true"
  toast.style.position = "fixed"
  toast.style.bottom = "20px"
  toast.style.right = "20px"
  toast.style.zIndex = "1000"
  toast.innerHTML = `<div class="d-flex">
    <div class="toast-body">${message}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto"></button>
  </div>`
  document.body.appendChild(toast)
  new bootstrap.Toast(toast).show()
  setTimeout(() => document.body.removeChild(toast), 3000)
}

// Load invoices from localStorage
function loadInvoices() {
  const stored = localStorage.getItem(INVOICES_STORAGE_KEY)
  if (stored) {
    invoices = JSON.parse(stored)
  } else {
    generateInvoices() // only if no data
  }
  renderTable()
}

// Save to localStorage
function persistInvoices() {
  localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices))
  localStorage.setItem("sync::invoices", Date.now())
}

// Generate sample invoices only if storage empty
function generateInvoices() {
  const statuses = ["paid", "pending", "overdue"]
  invoices = []
  for (let i = 1; i <= 30; i++) {
    invoices.push({
      id: i,
      clientId: Math.floor(Math.random() * 12) + 1,
      amount: Number((Math.random() * 1000 + 100).toFixed(2)),
      date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: statuses[Math.floor(Math.random() * statuses.length)],
    })
  }
  persistInvoices()
}

// Render table
function renderTable() {
  const tbody = document.getElementById("invoicesTableBody")
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()
  const statusFilter = document.getElementById("statusFilter").value

  const filtered = invoices.filter(i =>
    (i.id.toString().includes(searchTerm) || i.clientId.toString().includes(searchTerm)) &&
    (!statusFilter || i.status === statusFilter)
  )

  filtered.sort((a, b) => {
    let aVal = a[sortColumn]
    let bVal = b[sortColumn]
    if (typeof aVal === "string") { aVal = aVal.toLowerCase(); bVal = bVal.toLowerCase() }
    return sortDirection === "asc" ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1)
  })

  const start = (currentPage - 1) * itemsPerPage
  const paginated = filtered.slice(start, start + itemsPerPage)
  tbody.innerHTML = ""

  const colors = { paid: "success", pending: "warning", overdue: "danger" }
  paginated.forEach(i => {
    const row = document.createElement("tr")
    row.innerHTML = `
      <td>${i.id}</td>
      <td>${i.clientId}</td>
      <td>${formatCurrency(i.amount)}</td>
      <td>${formatDate(i.date)}</td>
      <td><span class="badge bg-${colors[i.status]}">${i.status}</span></td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editInvoice(${i.id})">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteInvoice(${i.id})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `
    tbody.appendChild(row)
  })

  renderPagination(filtered.length)
}

function renderPagination(totalItems) {
  const pagination = document.getElementById("pagination")
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  pagination.innerHTML = ""
  for (let i = 1; i <= totalPages; i++) {
    const li = document.createElement("li")
    li.className = `page-item ${i === currentPage ? "active" : ""}`
    li.innerHTML = `<a class="page-link" href="#" onclick="changePage(${i})">${i}</a>`
    pagination.appendChild(li)
  }
}
function changePage(p) { currentPage = p; renderTable() }
function sortTable(c) { sortColumn === c ? sortDirection = sortDirection === "asc" ? "desc" : "asc" : (sortColumn = c, sortDirection="asc"); renderTable() }

function openCreateModal() {
  document.getElementById("modalTitle").textContent = "Ajouter une facture"
  document.getElementById("invoiceForm").reset()
  document.getElementById("invoiceId").value = ""
}
function editInvoice(id) {
  const i = invoices.find(x => x.id === id)
  if (!i) return
  document.getElementById("modalTitle").textContent = "Modifier la facture"
  document.getElementById("invoiceId").value = i.id
  document.getElementById("invoiceClientId").value = i.clientId
  document.getElementById("invoiceAmount").value = i.amount
  document.getElementById("invoiceDate").value = i.date
  document.getElementById("invoiceStatus").value = i.status
  new bootstrap.Modal(document.getElementById("invoiceModal")).show()
}
function saveInvoice() {
  const id = document.getElementById("invoiceId").value
  const clientId = Number(document.getElementById("invoiceClientId").value)
  const amount = Number(document.getElementById("invoiceAmount").value)
  const date = document.getElementById("invoiceDate").value
  const status = document.getElementById("invoiceStatus").value

  if (id) {
    const idx = invoices.findIndex(x => x.id == id)
    if (idx !== -1) invoices[idx] = { ...invoices[idx], clientId, amount, date, status }
  } else {
    const maxId = invoices.length ? Math.max(...invoices.map(x => x.id)) : 0
    invoices.push({ id: maxId + 1, clientId, amount, date, status })
  }

  persistInvoices()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("invoiceModal"))
  if (modal) modal.hide()
  showToast("Facture enregistrée avec succès", "success")
}
function deleteInvoice(id) {
  deleteInvoiceId = id
  new bootstrap.Modal(document.getElementById("deleteModal")).show()
}
function confirmDelete() {
  invoices = invoices.filter(i => i.id !== deleteInvoiceId)
  persistInvoices()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("deleteModal"))
  if (modal) modal.hide()
  showToast("Facture supprimée", "success")
}

document.addEventListener("DOMContentLoaded", () => {
  loadInvoices()
  document.getElementById("searchInput")?.addEventListener("input", renderTable)
  document.getElementById("statusFilter")?.addEventListener("change", renderTable)
})
