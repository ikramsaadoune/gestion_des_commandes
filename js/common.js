// Sidebar toggle
document.addEventListener("DOMContentLoaded", () => {
  const sidebarToggle = document.getElementById("sidebarToggle")
  const sidebar = document.getElementById("sidebar")

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("active")
    })
  }
})


// js/common.js

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
    toast.style.zIndex = "9999";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function formatCurrency(amount) {
    return Number(amount).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}


// Export to CSV function
function exportToCSV() {
  const table = document.querySelector("table")
  if (!table) return

  const csv = []
  const rows = table.querySelectorAll("tr")

  for (const row of rows) {
    const cols = row.querySelectorAll("td, th")
    const csvRow = []

    for (const col of cols) {
      // Skip action columns
      if (col.textContent.includes("Actions")) continue
      csvRow.push('"' + col.textContent.replace(/"/g, '""') + '"')
    }

    if (csvRow.length > 0) {
      csv.push(csvRow.join(","))
    }
  }

  const csvContent = csv.join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", "export_" + new Date().getTime() + ".csv")
  link.style.visibility = "hidden"

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount)
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("fr-FR").format(date)
}
export function showToast(message, type) {
  const toast = document.createElement("div")
  toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`
  toast.style.zIndex = "9999"
  toast.textContent = message
  document.body.appendChild(toast)

  setTimeout(() => {
    toast.remove()
  }, 3000)
}

// Show toast notification



