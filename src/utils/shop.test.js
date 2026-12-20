import test from 'node:test'
import assert from 'node:assert/strict'
import { products } from '../data/products.js'
import { filterProducts, searchProducts } from './catalog.js'
import { levelAt, minutesAt } from './battery.js'
import { EMPTY_DELIVERY, makeReference, validateDelivery } from './checkout.js'
import { formatINR, totals } from './money.js'

test('totals stay in integer paise and apply shipping rules', () => {
  assert.deepEqual(totals([]), { subtotal: 0, shipping: 0, wrap: 0, total: 0, count: 0 })
  const cable = [{ price: 149900, qty: 3 }]
  assert.equal(totals(cable).total, 149900 * 3 + 19900)
  assert.equal(totals([{ price: 1000000, qty: 1 }]).shipping, 0)
  assert.equal(totals([{ price: 2499900, qty: 2 }], { method: 'express', gift: true }).total, 4999800 + 49900 + 29900)
  assert.match(formatINR(2499900), /24,999$/)
})

test('search covers name, category, colour and features', () => {
  const find = (q) => searchProducts(products, q).map((p) => p.slug)
  assert.equal(find('x1 pro')[0], 'x1-pro')
  assert.deepEqual(find('earbuds'), ['air'])
  assert.deepEqual(find('electric violet').sort(), ['air', 'x1'])
  assert.deepEqual(find('noise').sort(), ['air', 'x1', 'x1-pro'])
  assert.deepEqual(find('turntable'), [])
})

test('filters combine and sort', () => {
  const r = filterProducts(products, { categories: ['accessories'], max: 300000, sort: 'low' }).map((p) => p.slug)
  assert.deepEqual(r, ['charging-cable', 'ear-cushions'])
  assert.deepEqual(filterProducts(products, { colors: ['cyan'] }).map((p) => p.slug), ['x1', 'air'])
})

test('every product has specs, colours and valid related items', () => {
  const slugs = new Set(products.map((p) => p.slug))
  for (const p of products) {
    assert.ok(p.specs && p.colors.length && Number.isInteger(p.price), p.slug)
    p.related.forEach((r) => assert.ok(slugs.has(r) && r !== p.slug, `${p.slug} -> ${r}`))
  }
})

test('delivery validation and references', () => {
  assert.deepEqual(Object.keys(validateDelivery(EMPTY_DELIVERY)), ['name', 'city', 'pin'])
  const ok = { ...EMPTY_DELIVERY, name: 'Asha', city: 'Pune', pin: '411001' }
  assert.deepEqual(validateDelivery(ok), {})
  for (const pin of ['011001', '41100', '4110011', '41100a']) assert.ok(validateDelivery({ ...ok, pin }).pin, pin)
  assert.match(makeReference(), /^SNQ-[A-Z0-9]{6}$/)
  assert.match(makeReference(() => 0.999999), /^SNQ-9{6}$/)
})

test('charge curve agrees with the published figures', () => {
  assert.equal((levelAt(10) / 100) * 40, 5)
  assert.equal(levelAt(90), 100)
  for (const l of [0, 35, 80, 93, 100]) assert.ok(Math.abs(levelAt(minutesAt(l)) - l) < 1e-9)
})
