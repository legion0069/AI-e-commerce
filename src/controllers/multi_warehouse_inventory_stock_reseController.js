/**
 * Ai E-commerce platform - Controller Handler for Day 3
 * Milestone: Multi-Warehouse Inventory & Stock Reservation Engine
 */
const { MultiWarehouseInventoryStockRese } = require('../features/multi_warehouse_inventory_stock_rese');

class MultiWarehouseInventoryStockReseController {
  constructor(config = {}) {
    this.service = new MultiWarehouseInventoryStockRese(config);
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

module.exports = { MultiWarehouseInventoryStockReseController };
