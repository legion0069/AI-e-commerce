/**
 * Ai E-commerce platform - Commerce Utilities for Day 1
 * Milestone: Project Setup, Architecture & E-commerce Domain Schemas
 */

function normalizeSku(sku = '') {
  return String(sku).trim().toUpperCase().replace(/\s+/g, '-');
}

function calculateLineTotal(price = 0, quantity = 1, discountPct = 0) {
  const safePrice = Math.max(0, Number(price) || 0);
  const safeQty = Math.max(0, Number(quantity) || 0);
  const safeDiscount = Math.max(0, Math.min(100, Number(discountPct) || 0));
  const gross = safePrice * safeQty;
  const net = gross * (1 - safeDiscount / 100);
  return Number(net.toFixed(2));
}

module.exports = { normalizeSku, calculateLineTotal };
