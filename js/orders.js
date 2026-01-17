let orders = []
const ORDERS_STORAGE_KEY = "orders::local"
let currentPage = 1
const itemsPerPage = 10
let sortColumn = "id"
let sortDirection = "asc"
let deleteOrderId = null
let products = []
let users = []

function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount)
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

// Load products from localStorage or API
function loadProducts() {
  const stored = localStorage.getItem("products")
  if (stored) {
    products = JSON.parse(stored)
  } else {
    fetch("https://fakestoreapi.com/products")
      .then(response => response.json())
      .then(data => {
        products = data
        localStorage.setItem("products", JSON.stringify(products))
      })
      .catch(error => console.error("Error loading products:", error))
  }
}

// Load users from localStorage or API
function loadUsers() {
  const stored = localStorage.getItem("users")
  if (stored) {
    users = JSON.parse(stored)
  } else {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then(response => response.json())
      .then(data => {
        users = data
        localStorage.setItem("users", JSON.stringify(users))
      })
      .catch(error => console.error("Error loading users:", error))
  }
}
// Load orders from localStorage
function loadOrders() {
  const stored = localStorage.getItem(ORDERS_STORAGE_KEY)
  if (stored) {
    orders = JSON.parse(stored)
  } else {
    generateOrders() // only if no data
  }
  renderTable()
}

// Save to localStorage
function persistOrders() {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
  localStorage.setItem("sync::orders", Date.now())
}

// Generate sample orders only if storage empty
function generateOrders() {
  const statuses = ["pending", "processing", "completed", "cancelled"]
  orders = []
  for (let i = 1; i <= 50; i++) {
    orders.push({
      id: i,
      userId: Math.floor(Math.random() * 10) + 1,
      products: [Math.floor(Math.random() * 20) + 1, Math.floor(Math.random() * 20) + 1],
      total: Number((Math.random() * 500 + 50).toFixed(2)),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    })
  }
  persistOrders()
}
// -------------------- Table --------------------
// Render table
function renderTable() {
  const tbody = document.getElementById("ordersTableBody")
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()
  const statusFilter = document.getElementById("statusFilter").value

  const filtered = orders.filter(o =>
    (o.id.toString().includes(searchTerm) ||
     users.find(u => u.id === o.userId)?.name.toLowerCase().includes(searchTerm) ||
     o.products.some(pid => products.find(p => p.id === pid)?.title.toLowerCase().includes(searchTerm))) &&
    (!statusFilter || o.status === statusFilter)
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

  const colors = { pending: "warning", processing: "info", completed: "success", cancelled: "danger" }
  paginated.forEach(o => {
    const row = document.createElement("tr")
    const productNames = o.products.map(id => {
      const p = products.find(prod => prod.id === id)
      return p ? p.title.substring(0, 30) + (p.title.length > 30 ? '...' : '') : `ID: ${id}`
    }).join(', ')
    const user = users.find(u => u.id === o.userId)
    const userName = user ? user.name : `ID: ${o.userId}`
    row.innerHTML = `
      <td>${o.id}</td>
      <td>${userName}</td>
      <td>${productNames}</td>
      <td>${formatCurrency(o.total)}</td>
      <td><span class="badge bg-${colors[o.status]}">${o.status}</span></td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editOrder(${o.id})"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteOrder(${o.id})"><i class="fas fa-trash"></i></button>
      </td>
    `
    tbody.appendChild(row)
  })

  renderPagination(filtered.length)
}
// -------------------- Pagination & Sorting --------------------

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

// Populate product checkboxes
function populateProductCheckboxes(selected = []) {
  const container = document.getElementById("productsSelection")
  container.innerHTML = ""
  products.forEach(p => {
    const div = document.createElement("div")
    div.className = "form-check"
    div.innerHTML = `
      <input class="form-check-input" type="checkbox" value="${p.id}" id="product${p.id}" ${selected.includes(p.id) ? 'checked' : ''}>
      <label class="form-check-label" for="product${p.id}">
        ${p.title} - ${formatCurrency(p.price)}
      </label>
    `
    container.appendChild(div)
  })
}

// Populate user select
function populateUserSelect(selectedId = "") {
  const select = document.getElementById("orderUserId")
  select.innerHTML = '<option value="">Sélectionnez un client</option>'
  users.forEach(u => {
    const option = document.createElement("option")
    option.value = u.id
    option.textContent = `${u.name} (${u.email})`
    if (u.id == selectedId) option.selected = true
    select.appendChild(option)
  })
}
function openCreateModal() {
  document.getElementById("modalTitle").textContent = "Ajouter une commande"
  document.getElementById("orderForm").reset()
  document.getElementById("orderId").value = ""
  populateUserSelect()
  populateProductCheckboxes()
}
function editOrder(id) {
  const o = orders.find(x => x.id === id)
  if (!o) return
  document.getElementById("modalTitle").textContent = "Modifier la commande"
  document.getElementById("orderId").value = o.id
  populateUserSelect(o.userId)
  document.getElementById("orderStatus").value = o.status
  populateProductCheckboxes(o.products)
  new bootstrap.Modal(document.getElementById("orderModal")).show()
}
function saveOrder() {
  const id = document.getElementById("orderId").value
  const userId = Number(document.getElementById("orderUserId").value)
  const status = document.getElementById("orderStatus").value
  const selectedProducts = Array.from(document.querySelectorAll('#productsSelection input:checked')).map(cb => Number(cb.value))
  const total = selectedProducts.reduce((sum, pid) => {
    const p = products.find(prod => prod.id === pid)
    return sum + (p ? p.price : 0)
  }, 0)

  if (id) {
    const idx = orders.findIndex(x => x.id == id)
    if (idx !== -1) orders[idx] = { ...orders[idx], userId, total, status, products: selectedProducts }
  } else {
    const maxId = orders.length ? Math.max(...orders.map(x => x.id)) : 0
    orders.push({ id: maxId + 1, userId, total, status, products: selectedProducts, date: new Date().toISOString() })
  }

  persistOrders()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("orderModal"))
  if (modal) modal.hide()
  showToast("Commande enregistrée avec succès")
}
function deleteOrder(id) {
  deleteOrderId = id
  new bootstrap.Modal(document.getElementById("deleteModal")).show()
}
function confirmDelete() {
  orders = orders.filter(o => o.id !== deleteOrderId)
  persistOrders()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("deleteModal"))
  if (modal) modal.hide()
  showToast("Commande supprimée")
}
// -------------------- Init --------------------
document.addEventListener("DOMContentLoaded", () => {
  loadUsers()
  loadProducts()
  loadOrders()
  document.getElementById("searchInput")?.addEventListener("input", renderTable)
  document.getElementById("statusFilter")?.addEventListener("change", renderTable)
})


