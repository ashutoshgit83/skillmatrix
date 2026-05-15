namespace skill.matrix;

using { cuid, managed } from '@sap/cds/common';

/**
 * Core entity: Associates (employees) in the department
 */
entity Associates : cuid, managed {
  employeeId        : String(20)  @mandatory;
  firstName         : String(100) @mandatory;
  lastName          : String(100) @mandatory;
  email             : String(200);
  designation       : String(100);
  department        : String(100);
  location          : String(100);
  yearsOfExperience : Integer;
  currentProject    : String(200);
  manager           : String(200);
  status            : String(20) default 'Active';
  profilePicUrl     : String(500);
  // Virtual/Computed
  statusCriticality : Integer default 0;
  // Compositions
  skills            : Composition of many AssociateSkills on skills.associate = $self;
  projects          : Composition of many AssociateProjects on projects.associate = $self;
  certifications    : Composition of many AssociateCertifications on certifications.associate = $self;
  trainings         : Composition of many AssociateTrainings on trainings.associate = $self;
}

/**
 * SAP Skills associated with each associate
 */
entity AssociateSkills : cuid, managed {
  associate         : Association to Associates;
  skillName         : String(200) @mandatory;
  skillCategory     : String(100) @mandatory;
  proficiencyLevel  : String(20)  @mandatory;  // Beginner, Intermediate, Advanced, Expert
  yearsOfExperience : Integer;
  lastUsedDate      : Date;
  isCurrent         : Boolean default true;
  remarks           : String(500);
}

/**
 * Current and past project details
 */
entity AssociateProjects : cuid, managed {
  associate         : Association to Associates;
  projectName       : String(200) @mandatory;
  clientName        : String(200);
  role              : String(100);
  startDate         : Date @mandatory;
  endDate           : Date;
  isCurrent         : Boolean default false;
  projectType       : String(50);   // Implementation, Support, Migration, Upgrade, Rollout
  sapModules        : String(500);  // Comma separated: MM, SD, FI, CO, PP, etc.
  technologies      : String(500);  // Comma separated: ABAP, Fiori, RAP, CAP, HANA, BW
  description       : String(2000);
  teamSize          : Integer;
}

/**
 * SAP Certifications
 */
entity AssociateCertifications : cuid, managed {
  associate         : Association to Associates;
  certificationName : String(300) @mandatory;
  certificationId   : String(100);
  issuer            : String(200) default 'SAP';
  issueDate         : Date @mandatory;
  expiryDate        : Date;
  isActive          : Boolean default true;
  level             : String(50);   // Associate, Professional, Specialist
  area              : String(200);  // S/4HANA, BTP, SuccessFactors, etc.
}

/**
 * Training records
 */
entity AssociateTrainings : cuid, managed {
  associate         : Association to Associates;
  trainingName      : String(300) @mandatory;
  provider          : String(200);
  completionDate    : Date;
  duration          : Integer;      // hours
  trainingType      : String(50);   // Online, Classroom, Workshop, Self-paced
  status            : String(20) default 'Completed';  // Planned, InProgress, Completed
  score             : Integer;      // percentage
}

/**
 * Value help entities for dropdowns
 */
entity SkillCategories : cuid {
  code        : String(50);
  description : String(200);
}

entity ProficiencyLevels : cuid {
  code        : String(20);
  description : String(100);
  sortOrder   : Integer;
}

entity Designations : cuid {
  code        : String(100);
  description : String(200);
}

entity Departments : cuid {
  code        : String(100);
  description : String(200);
}

entity Locations : cuid {
  code        : String(100);
  description : String(200);
}

entity ProjectTypes : cuid {
  code        : String(50);
  description : String(200);
}

entity StatusValues : cuid {
  code        : String(20);
  description : String(100);
}
