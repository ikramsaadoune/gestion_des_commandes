// utils.js
export function sortData(data, column, direction = "asc") {
  return data.sort((a, b) => {
    let aVal = a[column]
    let bVal = b[column]
    if (typeof aVal === "string") {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }
    return direction === "asc" ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1)
  })
}

export function paginate(data, page = 1, perPage = 10) {
  const start = (page - 1) * perPage
  return data.slice(start, start + perPage)
}

export function formatCurrency(amount) {
  return Number(amount).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
}
