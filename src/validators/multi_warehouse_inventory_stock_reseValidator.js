/**
 * Ai E-commerce platform - Schema Validator for Day 3
 * Milestone: Multi-Warehouse Inventory & Stock Reservation Engine
 */

function validateMultiWarehouseInventoryStockReseInput(input) {
  const errors = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Item payload must be a plain object'] };
  }
  if (input.price !== undefined && (typeof input.price !== 'number' || Number.isNaN(input.price) || input.price < 0)) {
    errors.push('Price must be a non-negative number');
  }
  if (input.quantity !== undefined && (!Number.isInteger(input.quantity) || input.quantity < 0)) {
    errors.push('Quantity must be a non-negative integer');
  }
  return { valid: errors.length === 0, errors };
}

module.exports = { validateMultiWarehouseInventoryStockReseInput };
