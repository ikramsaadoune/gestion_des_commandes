// adapter.js
export function adaptClient(user) {
  const names = user.name.split(" ")
  return {
    id: user.id || Date.now() + Math.random(),
    first_name: names[0],
    last_name: names.slice(1).join(" "),
    email: user.email,
  }
}

export function adaptProduct(product) {
  return {
    id: product.id,
    title: product.title,
    price: Number(product.price),
    category: product.category,
    description: product.description || "",
  }
}

export function adaptOrder(order) {
  return {
    id: order.id,
    userId: order.userId,
    products: order.products,
    total: Number(order.total),
    status: order.status,
    date: order.date,
  }
}
