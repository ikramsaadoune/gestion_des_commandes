let users = []
let currentPage = 1
const itemsPerPage = 10
let sortColumn = "id"
let sortDirection = "asc"
let deleteUserId = null

const showToast = (message, type) => {
  console.log(`[${type}] ${message}`)
}

/* =========================
   LOAD USERS (FIXED)
========================= */
async function loadUsers() {
  try {
    // ✅ إلا ما كايناش فـ localStorage جيب من API
    if (!localStorage.getItem("users")) {
      const response = await fetch("https://jsonplaceholder.typicode.com/users")
      users = await response.json()
      localStorage.setItem("users", JSON.stringify(users)) // ✅
    } else {
      users = JSON.parse(localStorage.getItem("users")) // ✅
    }

    renderTable()
  } catch (error) {
    console.error("Error loading users:", error)
    showToast("Erreur lors du chargement", "danger")
  }
}

/* =========================
   RENDER TABLE (ما تبدّل والو)
========================= */
function renderTable() {
  const tbody = document.getElementById("usersTableBody")
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()

  const filteredUsers = users.filter((user) => {
    return (
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
    )
  })

  filteredUsers.sort((a, b) => {
    let aVal = a[sortColumn]
    let bVal = b[sortColumn]

    if (typeof aVal === "string") {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    return sortDirection === "asc"
      ? aVal > bVal ? 1 : -1
      : aVal < bVal ? 1 : -1
  })

  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage)

  tbody.innerHTML = ""

  paginatedUsers.forEach((user) => {
    const row = document.createElement("tr")
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.phone}</td>
      <td>
        <button class="btn btn-sm btn-info me-1" onclick="viewDetails(${user.id})">
          <i class="fas fa-eye"></i>
        </button>
        <button class="btn btn-sm btn-primary me-1" onclick="editUser(${user.id})">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `
    tbody.appendChild(row)
  })

  renderPagination(filteredUsers.length)
}

/* =========================
   PAGINATION / SORT (نفسهم)
========================= */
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

function changePage(page) {
  currentPage = page
  renderTable()
}

function sortTable(column) {
  if (sortColumn === column) {
    sortDirection = sortDirection === "asc" ? "desc" : "asc"
  } else {
    sortColumn = column
    sortDirection = "asc"
  }
  renderTable()
}

/* =========================
   EDIT (نفسها)
========================= */
function editUser(id) {
  const user = users.find((u) => u.id === id)
  if (!user) return

  document.getElementById("modalTitle").textContent = "Modifier l'utilisateur"
  document.getElementById("userId").value = user.id
  document.getElementById("userName").value = user.name
  document.getElementById("userEmail").value = user.email
  document.getElementById("userPhone").value = user.phone

  new bootstrap.Modal(document.getElementById("userModal")).show()
}

/* =========================
   SAVE USER (FIXED)
========================= */
function saveUser() {
  const id = document.getElementById("userId").value
  const name = document.getElementById("userName").value
  const email = document.getElementById("userEmail").value
  const phone = document.getElementById("userPhone").value

  if (id) {
    const index = users.findIndex((u) => u.id == id)
    if (index !== -1) {
      users[index] = { ...users[index], name, email, phone }
    }
  } else {
    const newUser = {
      id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name,
      email,
      phone,
    }
    users.push(newUser)
  }

  localStorage.setItem("users", JSON.stringify(users)) // ✅ FIX
  renderTable()

  bootstrap.Modal.getInstance(document.getElementById("userModal")).hide()
  showToast("Utilisateur enregistré avec succès")
}

/* =========================
   DELETE (FIXED)
========================= */
function deleteUser(id) {
  deleteUserId = id
  new bootstrap.Modal(document.getElementById("deleteModal")).show()
}

function confirmDelete() {
  users = users.filter((u) => u.id !== deleteUserId)

  localStorage.setItem("users", JSON.stringify(users)) // ✅ FIX
  renderTable()

  bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide()
  showToast("Utilisateur supprimé")
}

/* =========================
   DETAILS + INIT
========================= */
function viewDetails(id) {
  window.location.href = `user-detail.html?id=${id}`
}

document.addEventListener("DOMContentLoaded", () => {
  loadUsers()
  document.getElementById("searchInput").addEventListener("input", renderTable)
})
