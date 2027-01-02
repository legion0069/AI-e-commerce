/**
 * Ai E-commerce platform - Day 5 of 30
 * Milestone: Shopping Cart Service & Persistent Session Sync
 */

const { validateShoppingCartServicePersistentSesInput } = require('../validators/shopping_cart_service_persistent_sesValidator');
const { calculateLineTotal, normalizeSku } = require('../utils/shopping_cart_service_persistent_sesUtils');

class ShoppingCartServicePersistentSes {
  constructor(config = {}) {
    this.config = config;
    this.day = 5;
    this.name = 'Shopping Cart Service & Persistent Session Sync';
    this.createdAt = new Date().toISOString();
    this.status = 'active';
  }

  async execute(items = [], options = {}) {
    const list = Array.isArray(items) ? items : [items];
    const processed = list.map((item, index) => {
      const validation = validateShoppingCartServicePersistentSesInput(item);
      const sku = item && item.sku ? normalizeSku(item.sku) : `SKU-5-${index + 1}`;
      const total = calculateLineTotal(item && item.price, item && item.quantity, options.discountPct);
      return {
        sku,
        total,
        valid: validation.valid,
        errors: validation.errors,
        feature: 'shopping_cart_service_persistent_ses'
      };
    });

    const subtotal = Number(processed.reduce((acc, row) => acc + row.total, 0).toFixed(2));
    return {
      success: true,
      day: this.day,
      feature: 'shopping_cart_service_persistent_ses',
      itemCount: processed.length,
      subtotal,
      items: processed,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { ShoppingCartServicePersistentSes };
