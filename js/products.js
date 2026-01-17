let products = []
let currentPage = 1
const itemsPerPage = 10
let sortColumn = "id"
let sortDirection = "asc"
let deleteProductId = null

function formatCurrency(amount) {
  return amount.toFixed(2) + " €"
}

// Toast (ما تبدّل والو)
function showToast(message, type) {
  const toast = document.createElement("div")
  toast.className = `toast align-items-center text-bg-${type} border-0`
  toast.role = "alert"
  toast.ariaLive = "assertive"
  toast.ariaAtomic = "true"
  toast.style.position = "fixed"
  toast.style.bottom = "20px"
  toast.style.right = "20px"
  toast.style.zIndex = "1000"
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto"></button>
    </div>`
  document.body.appendChild(toast)
  new bootstrap.Toast(toast).show()
  setTimeout(() => document.body.removeChild(toast), 3000)
}

/* 
   LOAD PRODUCTS (FIX)
*/
async function loadProducts() {
  try {
    // localStorage
    if (!localStorage.getItem("products")) {
          // Fetch from API
      const response = await fetch("https://fakestoreapi.com/products")
      products = await response.json()
        // Save to localStorage
      localStorage.setItem("products", JSON.stringify(products)) 
    } else {
      products = JSON.parse(localStorage.getItem("products")) 
    }

    renderTable(); // Display products in the table
  } catch (error) {
    console.error("Error loading products:", error)
    showToast("Erreur lors du chargement", "danger")
  }
}

/*
   RENDER TABLE 
*/
function renderTable() {
  const tbody = document.getElementById("productsTableBody")
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()
  const categoryFilter = document.getElementById("categoryFilter").value

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(searchTerm)
    const matchesCategory = !categoryFilter || product.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  filteredProducts.sort((a, b) => {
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
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage)

  tbody.innerHTML = ""

  paginatedProducts.forEach((product) => {
    const row = document.createElement("tr")
    row.innerHTML = `
      <td>${product.id}</td>
      <td>${product.title.substring(0, 40)}...</td>
      <td>${formatCurrency(product.price)}</td>
      <td><span class="badge bg-secondary">${product.category}</span></td>
      <td>
        <button class="btn btn-sm btn-primary me-1" onclick="editProduct(${product.id})">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `
    tbody.appendChild(row)
  })

  renderPagination(filteredProducts.length)
}

/* 
   PAGINATION
 */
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
   EDIT / SAVE (FIX)
========================= */
function editProduct(id) {
  const product = products.find((p) => p.id === id)
  if (!product) return

  document.getElementById("modalTitle").textContent = "Modifier le produit"
  document.getElementById("productId").value = product.id
  document.getElementById("productTitle").value = product.title
  document.getElementById("productPrice").value = product.price
  document.getElementById("productCategory").value = product.category
  document.getElementById("productDescription").value = product.description

  new bootstrap.Modal(document.getElementById("productModal")).show()
}

function saveProduct() {
  const id = document.getElementById("productId").value
  const title = document.getElementById("productTitle").value
  const price = parseFloat(document.getElementById("productPrice").value)
  const category = document.getElementById("productCategory").value
  const description = document.getElementById("productDescription").value

  if (id) {
    const index = products.findIndex((p) => p.id == id)
    if (index !== -1) {
      products[index] = { ...products[index], title, price, category, description }
    }
  } else {
    const newProduct = {
      id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
      title,
      price,
      category,
      description,
    }
    products.push(newProduct)
  }

  localStorage.setItem("products", JSON.stringify(products)) //  FIX
  renderTable()

  bootstrap.Modal.getInstance(document.getElementById("productModal")).hide()
  showToast("Produit enregistré avec succès", "success")
}

/* =========================
   DELETE (FIX)
========================= */
function deleteProduct(id) {
  deleteProductId = id
  new bootstrap.Modal(document.getElementById("deleteModal")).show()
}

function confirmDelete() {
  products = products.filter((p) => p.id !== deleteProductId)

  localStorage.setItem("products", JSON.stringify(products)) //  FIX
  renderTable()

  bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide()
  showToast("Produit supprimé", "success")
}

/* 
   INIT
 */
document.addEventListener("DOMContentLoaded", () => {
  loadProducts()
  document.getElementById("searchInput").addEventListener("input", renderTable)
  document.getElementById("categoryFilter").addEventListener("change", renderTable)
})
