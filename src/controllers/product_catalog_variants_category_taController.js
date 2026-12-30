/**
 * Ai E-commerce platform - Controller Handler for Day 2
 * Milestone: Product Catalog, Variants & Category Taxonomy Store
 */
const { ProductCatalogVariantsCategoryTa } = require('../features/product_catalog_variants_category_ta');

class ProductCatalogVariantsCategoryTaController {
  constructor(config = {}) {
    this.service = new ProductCatalogVariantsCategoryTa(config);
  }

  async handleRequest(req = {}) {
    try {
      const items = req.items || req.body?.items || [];
      const options = req.options || req.body?.options || {};
      const data = await this.service.execute(items, options);
      return { statusCode: 200, data };
    } catch (err) {
      return { statusCode: 500, error: err.message || 'Commerce controller error' };
    }
  }
}

module.exports = { ProductCatalogVariantsCategoryTaController };
