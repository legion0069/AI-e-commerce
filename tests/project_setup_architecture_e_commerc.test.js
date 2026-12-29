/**
 * Automated Test Suite for Day 1: Project Setup, Architecture & E-commerce Domain Schemas
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ProjectSetupArchitectureECommerc } = require('../src/features/project_setup_architecture_e_commerc');
const { ProjectSetupArchitectureECommercController } = require('../src/controllers/project_setup_architecture_e_commercController');
const { normalizeSku, calculateLineTotal } = require('../src/utils/project_setup_architecture_e_commercUtils');

test('Day 1 ProjectSetupArchitectureECommerc processes items and calculates subtotal', async () => {
  const service = new ProjectSetupArchitectureECommerc();
  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });
  assert.equal(res.success, true);
  assert.equal(res.day, 1);
  assert.equal(res.itemCount, 1);
  assert.equal(res.items[0].sku, 'SHOE-BLK');
  assert.equal(res.items[0].valid, true);
  assert.equal(res.subtotal, 90);
});

test('Day 1 ProjectSetupArchitectureECommercController returns 200', async () => {
  const controller = new ProjectSetupArchitectureECommercController();
  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.subtotal, 20);
});

test('Day 1 utilities normalize SKUs and clamp discounts', () => {
  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');
  assert.equal(calculateLineTotal(100, 1, 150), 0);
});
