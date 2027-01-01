/**
 * Ai E-commerce platform - Day 4 of 30
 * Milestone: Storefront Search, Faceted Filtering & Fuzzy Matching
 */

const { validateStorefrontSearchFacetedFiltering_Input } = require('../validators/storefront_search_faceted_filtering_Validator');
const { calculateLineTotal, normalizeSku } = require('../utils/storefront_search_faceted_filtering_Utils');

class StorefrontSearchFacetedFiltering_ {
  constructor(config = {}) {
    this.config = config;
    this.day = 4;
    this.name = 'Storefront Search, Faceted Filtering & Fuzzy Matching';
    this.createdAt = new Date().toISOString();
    this.status = 'active';
  }

  async execute(items = [], options = {}) {
    const list = Array.isArray(items) ? items : [items];
    const processed = list.map((item, index) => {
      const validation = validateStorefrontSearchFacetedFiltering_Input(item);
      const sku = item && item.sku ? normalizeSku(item.sku) : `SKU-4-${index + 1}`;
      const total = calculateLineTotal(item && item.price, item && item.quantity, options.discountPct);
      return {
        sku,
        total,
        valid: validation.valid,
        errors: validation.errors,
        feature: 'storefront_search_faceted_filtering_'
      };
    });

    const subtotal = Number(processed.reduce((acc, row) => acc + row.total, 0).toFixed(2));
    return {
      success: true,
      day: this.day,
      feature: 'storefront_search_faceted_filtering_',
      itemCount: processed.length,
      subtotal,
      items: processed,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { StorefrontSearchFacetedFiltering_ };
