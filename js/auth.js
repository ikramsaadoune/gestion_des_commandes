// Check authentication
function checkAuth() {
  const isLoggedIn = sessionStorage.getItem("isLoggedIn")
  if (!isLoggedIn && !window.location.pathname.endsWith("index.html") && window.location.pathname !== "/") {
    window.location.href = "index.html"
  }
}

// Login function
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault()

    const username = document.getElementById("username").value
    const password = document.getElementById("password").value
    const errorDiv = document.getElementById("loginError")

    if (username === "admin" && password === "admin") {
      sessionStorage.setItem("isLoggedIn", "true")
      window.location.href = "dashboard.html"
    } else {
      errorDiv.classList.remove("d-none")
    }
  })
}

// Logout function
function logout() {
  sessionStorage.removeItem("isLoggedIn")
  window.location.href = "index.html"
}

// Check authentication on protected pages
if (!window.location.pathname.endsWith("index.html") && window.location.pathname !== "/") {
  checkAuth()
}
