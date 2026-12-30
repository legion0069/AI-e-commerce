/**
 * Ai E-commerce platform - Day 2 of 30
 * Milestone: Product Catalog, Variants & Category Taxonomy Store
 */

const { validateProductCatalogVariantsCategoryTaInput } = require('../validators/product_catalog_variants_category_taValidator');
const { calculateLineTotal, normalizeSku } = require('../utils/product_catalog_variants_category_taUtils');

class ProductCatalogVariantsCategoryTa {
  constructor(config = {}) {
    this.config = config;
    this.day = 2;
    this.name = 'Product Catalog, Variants & Category Taxonomy Store';
    this.createdAt = new Date().toISOString();
    this.status = 'active';
  }

  async execute(items = [], options = {}) {
    const list = Array.isArray(items) ? items : [items];
    const processed = list.map((item, index) => {
      const validation = validateProductCatalogVariantsCategoryTaInput(item);
      const sku = item && item.sku ? normalizeSku(item.sku) : `SKU-2-${index + 1}`;
      const total = calculateLineTotal(item && item.price, item && item.quantity, options.discountPct);
      return {
        sku,
        total,
        valid: validation.valid,
        errors: validation.errors,
        feature: 'product_catalog_variants_category_ta'
      };
    });

    const subtotal = Number(processed.reduce((acc, row) => acc + row.total, 0).toFixed(2));
    return {
      success: true,
      day: this.day,
      feature: 'product_catalog_variants_category_ta',
      itemCount: processed.length,
      subtotal,
      items: processed,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { ProductCatalogVariantsCategoryTa };
