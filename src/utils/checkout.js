export const EMPTY_DELIVERY = { name: '', city: '', pin: '', method: 'standard', slot: 'any', gift: false, note: '' }
export const SLOTS = { any: 'Any time', morning: 'Morning, 9 to 12', evening: 'Evening, 5 to 9' }

/** Returns { field: message } for everything that still needs attention. */
export function validateDelivery(d) {
  const e = {}
  if (d.name.trim().length < 2) e.name = 'Enter the name to show on the summary.'
  if (d.city.trim().length < 2) e.city = 'Enter a delivery city.'
  if (!/^[1-9]\d{5}$/.test(d.pin.trim())) e.pin = 'Enter a six-digit PIN code, such as 560001.'
  if (d.note.length > 160) e.note = 'Keep the gift note under 160 characters.'
  return e
}

/** Short local reference without look-alike characters. */
export function makeReference(random = Math.random) {
  const set = 'ACDEFGHJKMNPQRTUVWXY34679'
  return `SNQ-${Array.from({ length: 6 }, () => set[Math.floor(random() * set.length)]).join('')}`
}
