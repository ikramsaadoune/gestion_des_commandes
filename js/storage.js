
// storage.js
const STORAGE_KEYS = {
  CLIENTS: "clients_data",
  PRODUCTS: "products_data",
  USERS: "users_data",
  ORDERS: "orders_data",
};

export function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function loadData(key) {
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

export function clearData(key) {
  localStorage.removeItem(key)
}

