/**
 * Automated Test Suite for Day 2: Product Catalog, Variants & Category Taxonomy Store
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { ProductCatalogVariantsCategoryTa } = require('../src/features/product_catalog_variants_category_ta');
const { ProductCatalogVariantsCategoryTaController } = require('../src/controllers/product_catalog_variants_category_taController');
const { normalizeSku, calculateLineTotal } = require('../src/utils/product_catalog_variants_category_taUtils');

test('Day 2 ProductCatalogVariantsCategoryTa processes items and calculates subtotal', async () => {
  const service = new ProductCatalogVariantsCategoryTa();
  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });
  assert.equal(res.success, true);
  assert.equal(res.day, 2);
  assert.equal(res.itemCount, 1);
  assert.equal(res.items[0].sku, 'SHOE-BLK');
  assert.equal(res.items[0].valid, true);
  assert.equal(res.subtotal, 90);
});

test('Day 2 ProductCatalogVariantsCategoryTaController returns 200', async () => {
  const controller = new ProductCatalogVariantsCategoryTaController();
  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.subtotal, 20);
});

test('Day 2 utilities normalize SKUs and clamp discounts', () => {
  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');
  assert.equal(calculateLineTotal(100, 1, 150), 0);
});
