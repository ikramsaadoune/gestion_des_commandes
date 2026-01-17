// Get user ID from URL
const urlParams = new URLSearchParams(window.location.search)
const userId = urlParams.get("id")

// Load user details
async function loadUserDetails() {
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`)
    const user = await response.json()

    document.getElementById("detailName").textContent = user.name
    document.getElementById("detailId").textContent = user.id
    document.getElementById("detailEmail").textContent = user.email
    document.getElementById("detailPhone").textContent = user.phone
    document.getElementById("detailWebsite").textContent = user.website
    document.getElementById("detailCompany").textContent = user.company?.name || "-"

    const address = user.address
    document.getElementById("detailAddress").textContent =
      `${address.street}, ${address.suite}\n${address.city}, ${address.zipcode}`

    // Simulate activity
    const activityHtml = `
            <ul class="list-group">
                <li class="list-group-item">Dernière connexion: ${new Date().toLocaleDateString()}</li>
                <li class="list-group-item">Commandes effectuées: ${Math.floor(Math.random() * 20)}</li>
                <li class="list-group-item">Dépenses totales: ${formatCurrency(Math.random() * 5000)}</li>
            </ul>
        `
    document.getElementById("userActivity").innerHTML = activityHtml
  } catch (error) {
    console.error("[v0] Error loading user details:", error)
    showToast("Erreur lors du chargement", "danger")
  }
}

// Export to PDF
function exportToPDF() {
  const element = document.getElementById("pdfContent")
  const opt = {
    margin: 1,
    filename: `user_${userId}_details.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
  }

  html2pdf().set(opt).from(element).save()
  showToast("PDF généré avec succès")
}

// Declare variables
function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount)
}

function showToast(message, type = "success") {
  const toast = document.createElement("div")
  toast.className = `toast show bg-${type}`
  toast.textContent = message
  document.body.appendChild(toast)

  setTimeout(() => {
    document.body.removeChild(toast)
  }, 3000)
}

// Import html2pdf
const html2pdf = window.html2pdf

// Initialize
document.addEventListener("DOMContentLoaded", loadUserDetails)
