const translations = {
  fr: {
    "login.title": "MyManager",
    "login.subtitle": "Backoffice de Gestion",
    "login.username": "Nom d'utilisateur",
    "login.password": "Mot de passe",
    "login.submit": "Se connecter",
    "login.error": "Identifiants incorrects. Utilisez admin/admin",
    "login.hint": "Utilisez: admin / admin",
    "menu.dashboard": "Dashboard",
    "menu.users": "Utilisateurs",
    "menu.products": "Produits",
    "menu.orders": "Commandes",
    "menu.clients": "Clients",
    "menu.invoices": "Factures",
    "navbar.logout": "Déconnexion",
    "dashboard.title": "Tableau de Bord",
    "dashboard.totalUsers": "Total Utilisateurs",
    "dashboard.totalProducts": "Total Produits",
    "dashboard.totalOrders": "Total Commandes",
    "dashboard.revenue": "Revenus",
    "dashboard.filters": "Filtres",
    "dashboard.dateRange": "Plage de dates",
    "dashboard.last7days": "7 derniers jours",
    "dashboard.last30days": "30 derniers jours",
    "dashboard.last90days": "90 derniers jours",
    "dashboard.category": "Catégorie",
    "dashboard.allCategories": "Toutes",
    "dashboard.salesByCategory": "Ventes par Catégorie",
    "dashboard.orderStatus": "Statut des Commandes",
    "dashboard.monthlyRevenue": "Revenus Mensuels",
    "dashboard.productComparison": "Comparaison des Produits",
    "dashboard.priceQuantity": "Prix vs Quantité",
    "dashboard.orderDistribution": "Distribution des Commandes",
    "users.title": "Gestion des Utilisateurs",
    "users.addUser": "Ajouter",
    "users.search": "Rechercher...",
    "common.exportCSV": "Export CSV",
  },
  en: {
    "login.title": "MyManager",
    "login.subtitle": "Management Backoffice",
    "login.username": "Username",
    "login.password": "Password",
    "login.submit": "Login",
    "login.error": "Invalid credentials. Use admin/admin",
    "login.hint": "Use: admin / admin",
    "menu.dashboard": "Dashboard",
    "menu.users": "Users",
    "menu.products": "Products",
    "menu.orders": "Orders",
    "menu.clients": "Clients",
    "menu.invoices": "Invoices",
    "navbar.logout": "Logout",
    "dashboard.title": "Dashboard",
    "dashboard.totalUsers": "Total Users",
    "dashboard.totalProducts": "Total Products",
    "dashboard.totalOrders": "Total Orders",
    "dashboard.revenue": "Revenue",
    "dashboard.filters": "Filters",
    "dashboard.dateRange": "Date Range",
    "dashboard.last7days": "Last 7 days",
    "dashboard.last30days": "Last 30 days",
    "dashboard.last90days": "Last 90 days",
    "dashboard.category": "Category",
    "dashboard.allCategories": "All",
    "dashboard.salesByCategory": "Sales by Category",
    "dashboard.orderStatus": "Order Status",
    "dashboard.monthlyRevenue": "Monthly Revenue",
    "dashboard.productComparison": "Product Comparison",
    "dashboard.priceQuantity": "Price vs Quantity",
    "dashboard.orderDistribution": "Order Distribution",
    "users.title": "User Management",
    "users.addUser": "Add",
    "users.search": "Search...",
    "common.exportCSV": "Export CSV",
  },
  ar: {
    "login.title": "ماي مانجر",
    "login.subtitle": "لوحة التحكم الإدارية",
    "login.username": "اسم المستخدم",
    "login.password": "كلمة المرور",
    "login.submit": "تسجيل الدخول",
    "login.error": "بيانات غير صحيحة. استخدم admin/admin",
    "login.hint": "استخدم: admin / admin",
    "menu.dashboard": "لوحة القيادة",
    "menu.users": "المستخدمون",
    "menu.products": "المنتجات",
    "menu.orders": "الطلبات",
    "menu.clients": "العملاء",
    "menu.invoices": "الفواتير",
    "navbar.logout": "تسجيل الخروج",
    "dashboard.title": "لوحة القيادة",
    "dashboard.totalUsers": "إجمالي المستخدمين",
    "dashboard.totalProducts": "إجمالي المنتجات",
    "dashboard.totalOrders": "إجمالي الطلبات",
    "dashboard.revenue": "الإيرادات",
    "dashboard.filters": "الفلاتر",
    "dashboard.dateRange": "نطاق التاريخ",
    "dashboard.last7days": "آخر 7 أيام",
    "dashboard.last30days": "آخر 30 يوماً",
    "dashboard.last90days": "آخر 90 يوماً",
    "dashboard.category": "الفئة",
    "dashboard.allCategories": "الكل",
    "dashboard.salesByCategory": "المبيعات حسب الفئة",
    "dashboard.orderStatus": "حالة الطلبات",
    "dashboard.monthlyRevenue": "الإيرادات الشهرية",
    "dashboard.productComparison": "مقارنة المنتجات",
    "dashboard.priceQuantity": "السعر مقابل الكمية",
    "dashboard.orderDistribution": "توزيع الطلبات",
    "users.title": "إدارة المستخدمين",
    "users.addUser": "إضافة",
    "users.search": "بحث...",
    "common.exportCSV": "تصدير CSV",
  },
}

function changeLanguage(lang) {
  localStorage.setItem("language", lang)

  // Update HTML direction for Arabic
  if (lang === "ar") {
    document.documentElement.setAttribute("dir", "rtl")
  } else {
    document.documentElement.setAttribute("dir", "ltr")
  }

  // Update all elements with data-i18n attribute
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n")
    if (translations[lang] && translations[lang][key]) {
      element.textContent = translations[lang][key]
    }
  })

  // Update placeholders
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.getAttribute("data-i18n-placeholder")
    if (translations[lang] && translations[lang][key]) {
      element.placeholder = translations[lang][key]
    }
  })

  // Update current language display
  const currentLangElement = document.getElementById("currentLang")
  if (currentLangElement) {
    currentLangElement.textContent = lang.toUpperCase()
  }
}

// Initialize language on page load
document.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem("language") || "fr"
  changeLanguage(savedLang)
})
