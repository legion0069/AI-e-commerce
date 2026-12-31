/**
 * Automated Test Suite for Day 3: Multi-Warehouse Inventory & Stock Reservation Engine
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { MultiWarehouseInventoryStockRese } = require('../src/features/multi_warehouse_inventory_stock_rese');
const { MultiWarehouseInventoryStockReseController } = require('../src/controllers/multi_warehouse_inventory_stock_reseController');
const { normalizeSku, calculateLineTotal } = require('../src/utils/multi_warehouse_inventory_stock_reseUtils');

test('Day 3 MultiWarehouseInventoryStockRese processes items and calculates subtotal', async () => {
  const service = new MultiWarehouseInventoryStockRese();
  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });
  assert.equal(res.success, true);
  assert.equal(res.day, 3);
  assert.equal(res.itemCount, 1);
  assert.equal(res.items[0].sku, 'SHOE-BLK');
  assert.equal(res.items[0].valid, true);
  assert.equal(res.subtotal, 90);
});

test('Day 3 MultiWarehouseInventoryStockReseController returns 200', async () => {
  const controller = new MultiWarehouseInventoryStockReseController();
  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.subtotal, 20);
});

test('Day 3 utilities normalize SKUs and clamp discounts', () => {
  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');
  assert.equal(calculateLineTotal(100, 1, 150), 0);
});
