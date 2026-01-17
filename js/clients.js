let clients = []
const CLIENTS_STORAGE_KEY = "clients::local"
let currentPage = 1
const itemsPerPage = 10
let sortColumn = "id"
let sortDirection = "asc"
let deleteClientId = null

// Load clients
async function loadClients() {
  try {
    // get users from users localStorage
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
    //knjibo users mn local storage sinon knrj30 []

    clients = storedUsers.map(user => {
      //hadi ktbdal structure dyal user lstructure dyal client
      const names = user.name.split(" ")
      return {
        id: user.id,
        first_name: names[0],
        last_name: names.slice(1).join(" "),
        email: user.email
      }
    })

    renderTable()
  } catch (error) {
    console.error("Error loading clients:", error)
    showToast("Erreur lors du chargement", "danger")
  }
}



// Save clients to localStorage
function persistClients() {
  localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients))
  localStorage.setItem("sync::clients", Date.now()) // optional for cross-tab sync
}

// Render table
function renderTable() {
  const tbody = document.getElementById("clientsTableBody")
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()

  const filteredClients = clients.filter(client =>
    client.first_name.toLowerCase().includes(searchTerm) ||
    client.last_name.toLowerCase().includes(searchTerm) ||
    client.email.toLowerCase().includes(searchTerm)
  )

  filteredClients.sort((a, b) => {
    let aVal = a[sortColumn], bVal = b[sortColumn]
    if (typeof aVal === "string") { aVal = aVal.toLowerCase(); bVal = bVal.toLowerCase() }
    return sortDirection === "asc" ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1)
  })

  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedClients = filteredClients.slice(startIndex, startIndex + itemsPerPage)

  tbody.innerHTML = ""
  paginatedClients.forEach(c => {
    const row = document.createElement("tr")
    row.innerHTML = `
      <td>${c.id}</td>
      <td>${c.first_name}</td>
      <td>${c.last_name}</td>
      <td>${c.email}</td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editClient(${c.id})"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteClient(${c.id})"><i class="fas fa-trash"></i></button>
      </td>
    `
    tbody.appendChild(row)
  })

  renderPagination(filteredClients.length)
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
function changePage(page) { currentPage = page; renderTable() }
function sortTable(column) { sortColumn === column ? sortDirection = sortDirection === "asc" ? "desc" : "asc" : (sortColumn = column, sortDirection="asc"); renderTable() }

function openCreateModal() {
  document.getElementById("modalTitle").textContent = "Ajouter un client"
  document.getElementById("clientForm").reset()
  document.getElementById("clientId").value = ""
}

function editClient(id) {
  const c = clients.find(x => x.id === id)
  if (!c) return
  document.getElementById("modalTitle").textContent = "Modifier le client"
  document.getElementById("clientId").value = c.id
  document.getElementById("clientFirstName").value = c.first_name
  document.getElementById("clientLastName").value = c.last_name
  document.getElementById("clientEmail").value = c.email
  new bootstrap.Modal(document.getElementById("clientModal")).show()
}

function saveClient() {
  const id = document.getElementById("clientId").value
  const first_name = document.getElementById("clientFirstName").value
  const last_name = document.getElementById("clientLastName").value
  const email = document.getElementById("clientEmail").value

  if (id) {
    const idx = clients.findIndex(x => x.id == id)
    if (idx !== -1) clients[idx] = { ...clients[idx], first_name, last_name, email }
  } else {
    const maxId = clients.length ? Math.max(...clients.map(x => x.id)) : 0
    clients.push({ id: maxId + 1, first_name, last_name, email })
  }

  persistClients()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("clientModal"))
  if (modal) modal.hide()
  showToast("Client enregistré avec succès")
}

function deleteClient(id) {
  deleteClientId = id
  new bootstrap.Modal(document.getElementById("deleteModal")).show()
}
function confirmDelete() {
  clients = clients.filter(c => c.id !== deleteClientId)
  persistClients()
  renderTable()
  const modal = bootstrap.Modal.getInstance(document.getElementById("deleteModal"))
  if (modal) modal.hide()
  showToast("Client supprimé")
}

document.addEventListener("DOMContentLoaded", () => {
  loadClients()
  document.getElementById("searchInput")?.addEventListener("input", renderTable)
})
