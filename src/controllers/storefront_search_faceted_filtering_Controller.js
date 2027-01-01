/**
 * Ai E-commerce platform - Controller Handler for Day 4
 * Milestone: Storefront Search, Faceted Filtering & Fuzzy Matching
 */
const { StorefrontSearchFacetedFiltering_ } = require('../features/storefront_search_faceted_filtering_');

class StorefrontSearchFacetedFiltering_Controller {
  constructor(config = {}) {
    this.service = new StorefrontSearchFacetedFiltering_(config);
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

module.exports = { StorefrontSearchFacetedFiltering_Controller };
