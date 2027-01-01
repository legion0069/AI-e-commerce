/**
 * Automated Test Suite for Day 4: Storefront Search, Faceted Filtering & Fuzzy Matching
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { StorefrontSearchFacetedFiltering_ } = require('../src/features/storefront_search_faceted_filtering_');
const { StorefrontSearchFacetedFiltering_Controller } = require('../src/controllers/storefront_search_faceted_filtering_Controller');
const { normalizeSku, calculateLineTotal } = require('../src/utils/storefront_search_faceted_filtering_Utils');

test('Day 4 StorefrontSearchFacetedFiltering_ processes items and calculates subtotal', async () => {
  const service = new StorefrontSearchFacetedFiltering_();
  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });
  assert.equal(res.success, true);
  assert.equal(res.day, 4);
  assert.equal(res.itemCount, 1);
  assert.equal(res.items[0].sku, 'SHOE-BLK');
  assert.equal(res.items[0].valid, true);
  assert.equal(res.subtotal, 90);
});

test('Day 4 StorefrontSearchFacetedFiltering_Controller returns 200', async () => {
  const controller = new StorefrontSearchFacetedFiltering_Controller();
  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.subtotal, 20);
});

test('Day 4 utilities normalize SKUs and clamp discounts', () => {
  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');
  assert.equal(calculateLineTotal(100, 1, 150), 0);
});
