using { skill.matrix as db } from '../db/schema';
using from './annotations';

/**
 * Main service for Skill Matrix management
 */
service SkillMatrixService @(path: '/odata/v4/skill-matrix') {

  @odata.draft.enabled
  entity Associates as projection on db.Associates;

  entity AssociateSkills as projection on db.AssociateSkills;
  entity AssociateProjects as projection on db.AssociateProjects;
  entity AssociateCertifications as projection on db.AssociateCertifications;
  entity AssociateTrainings as projection on db.AssociateTrainings;

  // Value help entities (read-only)
  @readonly entity SkillCategories as projection on db.SkillCategories;
  @readonly entity ProficiencyLevels as projection on db.ProficiencyLevels;
  @readonly entity Designations as projection on db.Designations;
  @readonly entity Departments as projection on db.Departments;
  @readonly entity Locations as projection on db.Locations;
  @readonly entity ProjectTypes as projection on db.ProjectTypes;
  @readonly entity StatusValues as projection on db.StatusValues;
}
