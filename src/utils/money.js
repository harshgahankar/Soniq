const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
/** Paise in, formatted rupees out. */
export const formatINR = (paise) => inr.format(paise / 100)

export const FREE_SHIPPING_FROM = 1000000
export const SHIPPING_METHODS = {
  standard: { id: 'standard', name: 'Standard delivery', window: '3 to 5 working days', price: 19900, freeFrom: FREE_SHIPPING_FROM },
  express: { id: 'express', name: 'Express delivery', window: '1 to 2 working days', price: 49900 },
}
export const GIFT_WRAP = 29900

export const shippingCost = (subtotal, method = 'standard') => {
  const m = SHIPPING_METHODS[method]
  if (subtotal === 0 || (m.freeFrom && subtotal >= m.freeFrom)) return 0
  return m.price
}

/** lines: [{ price, qty }] */
export function totals(lines, { method = 'standard', gift = false } = {}) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)
  const shipping = shippingCost(subtotal, method)
  const wrap = gift && subtotal > 0 ? GIFT_WRAP : 0
  return { subtotal, shipping, wrap, total: subtotal + shipping + wrap, count: lines.reduce((n, l) => n + l.qty, 0) }
}
