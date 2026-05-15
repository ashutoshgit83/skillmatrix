using SkillMatrixService as service from './skill-matrix-service';

/**
 * Annotations for Associates entity - List Report & Object Page
 */
annotate service.Associates with @(
  UI: {
    // Selection Fields (Filter Bar)
    SelectionFields: [
      employeeId,
      firstName,
      lastName,
      department,
      designation,
      location,
      status,
      currentProject
    ],

    // List Report columns
    LineItem: [
      { $Type: 'UI.DataField', Value: employeeId, Label: 'Employee ID', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: firstName, Label: 'First Name', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: lastName, Label: 'Last Name', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: designation, Label: 'Designation', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: department, Label: 'Department', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: location, Label: 'Location', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: yearsOfExperience, Label: 'Years Exp.', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: currentProject, Label: 'Current Project', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: status, Label: 'Status', Criticality: statusCriticality, ![@UI.Importance]: #High }
    ],

    // Header Info
    HeaderInfo: {
      TypeName: 'Associate',
      TypeNamePlural: 'Associates',
      Title: { $Type: 'UI.DataField', Value: firstName },
      Description: { $Type: 'UI.DataField', Value: designation }
    },

    // Object Page Header Facets
    HeaderFacets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#Experience', Label: 'Experience' },
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#Status', Label: 'Status' }
    ],

    // Data Points for Header
    DataPoint#Experience: {
      Value: yearsOfExperience,
      Title: 'Years of Experience'
    },
    DataPoint#Status: {
      Value: status,
      Title: 'Status',
      Criticality: statusCriticality
    },

    // Object Page Facets
    Facets: [
      {
        $Type: 'UI.CollectionFacet',
        ID: 'GeneralInfo',
        Label: 'General Information',
        Facets: [
          { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#PersonalDetails', Label: 'Personal Details' },
          { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#ProfessionalDetails', Label: 'Professional Details' }
        ]
      },
      {
        $Type: 'UI.ReferenceFacet',
        ID: 'SkillsFacet',
        Target: 'skills/@UI.LineItem',
        Label: 'SAP Skills'
      },
      {
        $Type: 'UI.ReferenceFacet',
        ID: 'ProjectsFacet',
        Target: 'projects/@UI.LineItem',
        Label: 'Projects'
      },
      {
        $Type: 'UI.ReferenceFacet',
        ID: 'CertificationsFacet',
        Target: 'certifications/@UI.LineItem',
        Label: 'Certifications'
      },
      {
        $Type: 'UI.ReferenceFacet',
        ID: 'TrainingsFacet',
        Target: 'trainings/@UI.LineItem',
        Label: 'Trainings'
      },
    ],

    // Field Groups for Object Page
    FieldGroup#PersonalDetails: {
      Label: 'Personal Details',
      Data: [
        { $Type: 'UI.DataField', Value: employeeId, Label: 'Employee ID' },
        { $Type: 'UI.DataField', Value: firstName, Label: 'First Name' },
        { $Type: 'UI.DataField', Value: lastName, Label: 'Last Name' },
        { $Type: 'UI.DataField', Value: email, Label: 'Email' },
        { $Type: 'UI.DataField', Value: location, Label: 'Location' },
        { $Type: 'UI.DataField', Value: manager, Label: 'Manager' }
      ]
    },
    FieldGroup#ProfessionalDetails: {
      Label: 'Professional Details',
      Data: [
        { $Type: 'UI.DataField', Value: designation, Label: 'Designation' },
        { $Type: 'UI.DataField', Value: department, Label: 'Department' },
        { $Type: 'UI.DataField', Value: yearsOfExperience, Label: 'Years of Experience' },
        { $Type: 'UI.DataField', Value: currentProject, Label: 'Current Project' },
        { $Type: 'UI.DataField', Value: status, Label: 'Status' }
      ]
    },

  }
);

// Value helps for Associates
annotate service.Associates with {
  department @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'Departments',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: department, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
  designation @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'Designations',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: designation, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
  location @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'Locations',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: location, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
  status @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'StatusValues',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: status, ValueListProperty: 'code' }
    ]
  };
};

/**
 * Annotations for AssociateSkills - sub-entity table
 */
annotate service.AssociateSkills with @(
  UI: {
    LineItem: [
      { $Type: 'UI.DataField', Value: skillName, Label: 'Skill Name', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: skillCategory, Label: 'Category', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: proficiencyLevel, Label: 'Proficiency', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: yearsOfExperience, Label: 'Years Exp.', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: lastUsedDate, Label: 'Last Used', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent, Label: 'Current', ![@UI.Importance]: #Medium }
    ],
    HeaderInfo: {
      TypeName: 'Skill',
      TypeNamePlural: 'Skills',
      Title: { $Type: 'UI.DataField', Value: skillName },
      Description: { $Type: 'UI.DataField', Value: skillCategory }
    },
    Facets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#SkillDetails', Label: 'Skill Details' }
    ],
    FieldGroup#SkillDetails: {
      Data: [
        { $Type: 'UI.DataField', Value: skillName, Label: 'Skill Name' },
        { $Type: 'UI.DataField', Value: skillCategory, Label: 'Category' },
        { $Type: 'UI.DataField', Value: proficiencyLevel, Label: 'Proficiency Level' },
        { $Type: 'UI.DataField', Value: yearsOfExperience, Label: 'Years of Experience' },
        { $Type: 'UI.DataField', Value: lastUsedDate, Label: 'Last Used Date' },
        { $Type: 'UI.DataField', Value: isCurrent, Label: 'Currently Using' },
        { $Type: 'UI.DataField', Value: remarks, Label: 'Remarks' }
      ]
    }
  }
);

// Value helps for Skills
annotate service.AssociateSkills with {
  skillCategory @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'SkillCategories',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: skillCategory, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
  proficiencyLevel @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'ProficiencyLevels',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: proficiencyLevel, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
};

/**
 * Annotations for AssociateProjects
 */
annotate service.AssociateProjects with @(
  UI: {
    LineItem: [
      { $Type: 'UI.DataField', Value: projectName, Label: 'Project', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: clientName, Label: 'Client', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: role, Label: 'Role', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: startDate, Label: 'Start Date', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: endDate, Label: 'End Date', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent, Label: 'Current', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: projectType, Label: 'Type', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: sapModules, Label: 'SAP Modules', ![@UI.Importance]: #Medium }
    ],
    HeaderInfo: {
      TypeName: 'Project',
      TypeNamePlural: 'Projects',
      Title: { $Type: 'UI.DataField', Value: projectName },
      Description: { $Type: 'UI.DataField', Value: role }
    },
    Facets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#ProjectDetails', Label: 'Project Details' }
    ],
    FieldGroup#ProjectDetails: {
      Data: [
        { $Type: 'UI.DataField', Value: projectName, Label: 'Project Name' },
        { $Type: 'UI.DataField', Value: clientName, Label: 'Client' },
        { $Type: 'UI.DataField', Value: role, Label: 'Role' },
        { $Type: 'UI.DataField', Value: startDate, Label: 'Start Date' },
        { $Type: 'UI.DataField', Value: endDate, Label: 'End Date' },
        { $Type: 'UI.DataField', Value: isCurrent, Label: 'Currently Active' },
        { $Type: 'UI.DataField', Value: projectType, Label: 'Project Type' },
        { $Type: 'UI.DataField', Value: sapModules, Label: 'SAP Modules' },
        { $Type: 'UI.DataField', Value: technologies, Label: 'Technologies' },
        { $Type: 'UI.DataField', Value: teamSize, Label: 'Team Size' },
        { $Type: 'UI.DataField', Value: description, Label: 'Description' }
      ]
    }
  }
);

annotate service.AssociateProjects with {
  projectType @Common.ValueListWithFixedValues @Common.ValueList: {
    CollectionPath: 'ProjectTypes',
    Parameters: [
      { $Type: 'Common.ValueListParameterInOut', LocalDataProperty: projectType, ValueListProperty: 'code' },
      { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'description' }
    ]
  };
};

/**
 * Annotations for Certifications
 */
annotate service.AssociateCertifications with @(
  UI: {
    LineItem: [
      { $Type: 'UI.DataField', Value: certificationName, Label: 'Certification', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: issuer, Label: 'Issuer', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: issueDate, Label: 'Issue Date', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: expiryDate, Label: 'Expiry Date', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: isActive, Label: 'Active', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: level, Label: 'Level', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: area, Label: 'Area', ![@UI.Importance]: #Medium }
    ],
    HeaderInfo: {
      TypeName: 'Certification',
      TypeNamePlural: 'Certifications',
      Title: { $Type: 'UI.DataField', Value: certificationName },
      Description: { $Type: 'UI.DataField', Value: area }
    },
    Facets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#CertDetails', Label: 'Certification Details' }
    ],
    FieldGroup#CertDetails: {
      Data: [
        { $Type: 'UI.DataField', Value: certificationName, Label: 'Certification Name' },
        { $Type: 'UI.DataField', Value: certificationId, Label: 'Certification ID' },
        { $Type: 'UI.DataField', Value: issuer, Label: 'Issuer' },
        { $Type: 'UI.DataField', Value: issueDate, Label: 'Issue Date' },
        { $Type: 'UI.DataField', Value: expiryDate, Label: 'Expiry Date' },
        { $Type: 'UI.DataField', Value: isActive, Label: 'Active' },
        { $Type: 'UI.DataField', Value: level, Label: 'Level' },
        { $Type: 'UI.DataField', Value: area, Label: 'Area' }
      ]
    }
  }
);

/**
 * Annotations for Trainings
 */
annotate service.AssociateTrainings with @(
  UI: {
    LineItem: [
      { $Type: 'UI.DataField', Value: trainingName, Label: 'Training', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: provider, Label: 'Provider', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: completionDate, Label: 'Completed', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: duration, Label: 'Duration (hrs)', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: trainingType, Label: 'Type', ![@UI.Importance]: #Medium },
      { $Type: 'UI.DataField', Value: status, Label: 'Status', ![@UI.Importance]: #High },
      { $Type: 'UI.DataField', Value: score, Label: 'Score %', ![@UI.Importance]: #Medium }
    ],
    HeaderInfo: {
      TypeName: 'Training',
      TypeNamePlural: 'Trainings',
      Title: { $Type: 'UI.DataField', Value: trainingName },
      Description: { $Type: 'UI.DataField', Value: provider }
    },
    Facets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#TrainingDetails', Label: 'Training Details' }
    ],
    FieldGroup#TrainingDetails: {
      Data: [
        { $Type: 'UI.DataField', Value: trainingName, Label: 'Training Name' },
        { $Type: 'UI.DataField', Value: provider, Label: 'Provider' },
        { $Type: 'UI.DataField', Value: completionDate, Label: 'Completion Date' },
        { $Type: 'UI.DataField', Value: duration, Label: 'Duration (hours)' },
        { $Type: 'UI.DataField', Value: trainingType, Label: 'Training Type' },
        { $Type: 'UI.DataField', Value: status, Label: 'Status' },
        { $Type: 'UI.DataField', Value: score, Label: 'Score (%)' }
      ]
    }
  }
);
