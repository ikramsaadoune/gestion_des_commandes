// dataManager.js
import { saveData, loadData, STORAGE_KEYS } from "./storage.js"
import { adaptClient, adaptProduct, adaptOrder } from "./adapter.js"

export function loadClients() {
  let data = loadData(STORAGE_KEYS.CLIENTS)
  return data.map(adaptClient)
}

export function saveClients(data) {
  saveData(STORAGE_KEYS.CLIENTS, data)
}

export function loadProducts() {
  let data = loadData(STORAGE_KEYS.PRODUCTS)
  return data.map(adaptProduct)
}

export function saveProducts(data) {
  saveData(STORAGE_KEYS.PRODUCTS, data)
}

export function loadOrders() {
  let data = loadData(STORAGE_KEYS.ORDERS)
  return data.map(adaptOrder)
}

export function saveOrders(data) {
  saveData(STORAGE_KEYS.ORDERS, data)
}
