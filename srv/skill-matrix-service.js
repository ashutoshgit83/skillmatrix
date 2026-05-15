const cds = require('@sap/cds');

class SkillMatrixService extends cds.ApplicationService {
  async init() {
    const { Associates, AssociateSkills, AssociateProjects, AssociateCertifications, AssociateTrainings } = this.entities;

    // Add computed fields before READ
    this.after('READ', Associates, this._computeStatusCriticality);

    // Validation handlers
    this.before('CREATE', Associates, this._validateAssociate);
    this.before('UPDATE', Associates, this._validateAssociate);
    this.before('CREATE', AssociateSkills, this._validateSkill);
    this.before('UPDATE', AssociateSkills, this._validateSkill);
    this.before('CREATE', AssociateProjects, this._validateProject);
    this.before('UPDATE', AssociateProjects, this._validateProject);

    await super.init();
  }

  /**
   * Compute status criticality for UI display
   */
  _computeStatusCriticality(results) {
    const items = Array.isArray(results) ? results : [results];
    for (const item of items) {
      if (!item) continue;
      switch (item.status) {
        case 'Active':
          item.statusCriticality = 3; // Positive (green)
          break;
        case 'Inactive':
          item.statusCriticality = 1; // Negative (red)
          break;
        case 'OnLeave':
          item.statusCriticality = 2; // Critical (yellow/orange)
          break;
        default:
          item.statusCriticality = 0; // Neutral
      }
    }
  }

  /**
   * Validate Associate data
   */
  async _validateAssociate(req) {
    const { employeeId, firstName, lastName } = req.data;
    if (!employeeId) req.error(400, 'Employee ID is required', 'employeeId');
    if (!firstName) req.error(400, 'First Name is required', 'firstName');
    if (!lastName) req.error(400, 'Last Name is required', 'lastName');
  }

  /**
   * Validate Skill data
   */
  async _validateSkill(req) {
    const { skillName, skillCategory, proficiencyLevel } = req.data;
    if (!skillName) req.error(400, 'Skill Name is required', 'skillName');
    if (!skillCategory) req.error(400, 'Skill Category is required', 'skillCategory');
    if (!proficiencyLevel) req.error(400, 'Proficiency Level is required', 'proficiencyLevel');
  }

  /**
   * Validate Project data
   */
  async _validateProject(req) {
    const { projectName, startDate, endDate } = req.data;
    if (!projectName) req.error(400, 'Project Name is required', 'projectName');
    if (!startDate) req.error(400, 'Start Date is required', 'startDate');
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      req.error(400, 'End Date must be after Start Date', 'endDate');
    }
  }
}

module.exports = SkillMatrixService;
