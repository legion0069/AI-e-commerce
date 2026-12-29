/**
 * Ai E-commerce platform - Controller Handler for Day 1
 * Milestone: Project Setup, Architecture & E-commerce Domain Schemas
 */
const { ProjectSetupArchitectureECommerc } = require('../features/project_setup_architecture_e_commerc');

class ProjectSetupArchitectureECommercController {
  constructor(config = {}) {
    this.service = new ProjectSetupArchitectureECommerc(config);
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

module.exports = { ProjectSetupArchitectureECommercController };
