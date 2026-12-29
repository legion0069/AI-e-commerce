/**
 * Ai E-commerce platform - Day 1 of 30
 * Milestone: Project Setup, Architecture & E-commerce Domain Schemas
 */

const { validateProjectSetupArchitectureECommercInput } = require('../validators/project_setup_architecture_e_commercValidator');
const { calculateLineTotal, normalizeSku } = require('../utils/project_setup_architecture_e_commercUtils');

class ProjectSetupArchitectureECommerc {
  constructor(config = {}) {
    this.config = config;
    this.day = 1;
    this.name = 'Project Setup, Architecture & E-commerce Domain Schemas';
    this.createdAt = new Date().toISOString();
    this.status = 'active';
  }

  async execute(items = [], options = {}) {
    const list = Array.isArray(items) ? items : [items];
    const processed = list.map((item, index) => {
      const validation = validateProjectSetupArchitectureECommercInput(item);
      const sku = item && item.sku ? normalizeSku(item.sku) : `SKU-1-${index + 1}`;
      const total = calculateLineTotal(item && item.price, item && item.quantity, options.discountPct);
      return {
        sku,
        total,
        valid: validation.valid,
        errors: validation.errors,
        feature: 'project_setup_architecture_e_commerc'
      };
    });

    const subtotal = Number(processed.reduce((acc, row) => acc + row.total, 0).toFixed(2));
    return {
      success: true,
      day: this.day,
      feature: 'project_setup_architecture_e_commerc',
      itemCount: processed.length,
      subtotal,
      items: processed,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { ProjectSetupArchitectureECommerc };
