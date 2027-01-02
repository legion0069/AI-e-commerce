/**
 * Automated Test Suite for Day 5: Shopping Cart Service & Persistent Session Sync
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ShoppingCartServicePersistentSes } = require('../src/features/shopping_cart_service_persistent_ses');
const { ShoppingCartServicePersistentSesController } = require('../src/controllers/shopping_cart_service_persistent_sesController');
const { normalizeSku, calculateLineTotal } = require('../src/utils/shopping_cart_service_persistent_sesUtils');

test('Day 5 ShoppingCartServicePersistentSes processes items and calculates subtotal', async () => {
  const service = new ShoppingCartServicePersistentSes();
  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });
  assert.equal(res.success, true);
  assert.equal(res.day, 5);
  assert.equal(res.itemCount, 1);
  assert.equal(res.items[0].sku, 'SHOE-BLK');
  assert.equal(res.items[0].valid, true);
  assert.equal(res.subtotal, 90);
});

test('Day 5 ShoppingCartServicePersistentSesController returns 200', async () => {
  const controller = new ShoppingCartServicePersistentSesController();
  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.subtotal, 20);
});

test('Day 5 utilities normalize SKUs and clamp discounts', () => {
  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');
  assert.equal(calculateLineTotal(100, 1, 150), 0);
});
