sap.ui.define([
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/VBox",
  "sap/m/HBox",
  "sap/m/Title",
  "sap/m/Text",
  "sap/m/Table",
  "sap/m/Column",
  "sap/m/ColumnListItem",
  "sap/m/Label",
  "sap/m/IconTabBar",
  "sap/m/IconTabFilter",
  "sap/ui/model/json/JSONModel",
  "sap/viz/ui5/controls/VizFrame",
  "sap/viz/ui5/data/FlattenedDataset",
  "sap/viz/ui5/data/DimensionDefinition",
  "sap/viz/ui5/data/MeasureDefinition",
  "sap/viz/ui5/controls/common/feeds/FeedItem",
  "sap/viz/ui5/controls/Popover"
], function (
  Dialog, Button, VBox, HBox, Title, Text, Table, Column, ColumnListItem,
  Label, IconTabBar, IconTabFilter, JSONModel, VizFrame, FlattenedDataset,
  DimensionDefinition, MeasureDefinition, FeedItem, VizPopover
) {
  "use strict";

  let _oDashboardDialog = null;
  let _oDrillDownDialog = null;
  let _oVizPopover = null;

  /**
   * Fetches all data from the OData service for dashboard aggregation
   */
  async function _fetchDashboardData(oModel) {
    const sServiceUrl = oModel.getServiceUrl();
    const oHeaders = { "Accept": "application/json" };

    const [associatesRes, skillsRes, projectsRes, certsRes] = await Promise.all([
      fetch(sServiceUrl + "Associates?$filter=IsActiveEntity eq true", { headers: oHeaders }),
      fetch(sServiceUrl + "AssociateSkills?$filter=IsActiveEntity eq true", { headers: oHeaders }),
      fetch(sServiceUrl + "AssociateProjects?$filter=IsActiveEntity eq true", { headers: oHeaders }),
      fetch(sServiceUrl + "AssociateCertifications?$filter=IsActiveEntity eq true", { headers: oHeaders })
    ]);

    const associates = (await associatesRes.json()).value || [];
    const skills = (await skillsRes.json()).value || [];
    const projects = (await projectsRes.json()).value || [];
    const certifications = (await certsRes.json()).value || [];

    return { associates, skills, projects, certifications };
  }

  /**
   * Aggregates data into KPI formats for charts
   */
  function _buildKPIData(rawData) {
    const { associates, skills, projects, certifications } = rawData;

    // KPI 1: Skills by Category
    const skillsByCat = {};
    skills.forEach(function (s) {
      skillsByCat[s.skillCategory] = (skillsByCat[s.skillCategory] || 0) + 1;
    });
    const skillsByCategoryData = Object.keys(skillsByCat).map(function (k) {
      return { category: k, count: skillsByCat[k] };
    });

    // KPI 2: Proficiency distribution
    const profDist = {};
    skills.forEach(function (s) {
      profDist[s.proficiencyLevel] = (profDist[s.proficiencyLevel] || 0) + 1;
    });
    const proficiencyData = Object.keys(profDist).map(function (k) {
      return { level: k, count: profDist[k] };
    });

    // KPI 3: Associates by Department
    const deptDist = {};
    associates.forEach(function (a) {
      deptDist[a.department] = (deptDist[a.department] || 0) + 1;
    });
    const departmentData = Object.keys(deptDist).map(function (k) {
      return { department: k, count: deptDist[k] };
    });

    // KPI 4: Associates by Location
    const locDist = {};
    associates.forEach(function (a) {
      locDist[a.location] = (locDist[a.location] || 0) + 1;
    });
    const locationData = Object.keys(locDist).map(function (k) {
      return { location: k, count: locDist[k] };
    });

    // KPI 5: Project types distribution
    const projTypeDist = {};
    projects.forEach(function (p) {
      projTypeDist[p.projectType] = (projTypeDist[p.projectType] || 0) + 1;
    });
    const projectTypeData = Object.keys(projTypeDist).map(function (k) {
      return { projectType: k, count: projTypeDist[k] };
    });

    // KPI 6: Experience distribution (buckets)
    const expBuckets = { "0-3 Years": 0, "4-7 Years": 0, "8-12 Years": 0, "13+ Years": 0 };
    associates.forEach(function (a) {
      const yrs = a.yearsOfExperience || 0;
      if (yrs <= 3) expBuckets["0-3 Years"]++;
      else if (yrs <= 7) expBuckets["4-7 Years"]++;
      else if (yrs <= 12) expBuckets["8-12 Years"]++;
      else expBuckets["13+ Years"]++;
    });
    const experienceData = Object.keys(expBuckets).map(function (k) {
      return { range: k, count: expBuckets[k] };
    });

    // Summary KPIs
    const totalAssociates = associates.length;
    const totalSkills = skills.length;
    const activeProjects = projects.filter(function (p) { return p.isCurrent; }).length;
    const totalCerts = certifications.length;

    return {
      skillsByCategoryData,
      proficiencyData,
      departmentData,
      locationData,
      projectTypeData,
      experienceData,
      summary: { totalAssociates, totalSkills, activeProjects, totalCerts },
      rawData
    };
  }

  /**
   * Creates a VizFrame chart
   */
  function _createChart(sId, sType, aDimensions, aMeasures, sTitle) {
    const oDimDefs = aDimensions.map(function (d) {
      return new DimensionDefinition({ name: d.name, value: "{" + d.field + "}" });
    });
    const oMeasDefs = aMeasures.map(function (m) {
      return new MeasureDefinition({ name: m.name, value: "{" + m.field + "}" });
    });

    const oDataset = new FlattenedDataset({
      dimensions: oDimDefs,
      measures: oMeasDefs,
      data: { path: "/" }
    });

    const oVizFrame = new VizFrame(sId, {
      width: "100%",
      height: "280px",
      vizType: sType,
      dataset: oDataset,
      vizProperties: {
        title: { text: sTitle, visible: true },
        plotArea: { dataLabel: { visible: true } },
        legend: { visible: true }
      },
      selectData: function (oEvent) {
        _handleChartDrillDown(oEvent, sId);
      }
    });

    // Add feeds
    const sDimFeedId = sType === "pie" || sType === "donut" ? "color" : "categoryAxis";
    oVizFrame.addFeed(new FeedItem({ uid: sDimFeedId, type: "Dimension", values: aDimensions.map(function (d) { return d.name; }) }));
    oVizFrame.addFeed(new FeedItem({ uid: "valueAxis", type: "Measure", values: aMeasures.map(function (m) { return m.name; }) }));

    return oVizFrame;
  }

  /**
   * Handles chart drill-down - shows records matching the selected chart segment
   */
  function _handleChartDrillDown(oEvent, sChartId) {
    const aData = oEvent.getParameter("data");
    if (!aData || aData.length === 0) return;

    const oSelectedData = aData[0].data;
    const sDashModel = _oDashboardDialog.getModel("dashboard");
    const oRawData = sDashModel.getProperty("/rawData");

    let sTitle = "Drill-Down Details";
    let aFilteredRecords = [];

    // Determine which chart was clicked and filter accordingly
    if (sChartId.indexOf("skillsByCategory") > -1) {
      const sCat = oSelectedData.Category || oSelectedData.category;
      sTitle = "Skills in: " + sCat;
      aFilteredRecords = oRawData.skills.filter(function (s) { return s.skillCategory === sCat; });
    } else if (sChartId.indexOf("proficiency") > -1) {
      const sLevel = oSelectedData.Level || oSelectedData.level;
      sTitle = "Skills at Level: " + sLevel;
      aFilteredRecords = oRawData.skills.filter(function (s) { return s.proficiencyLevel === sLevel; });
    } else if (sChartId.indexOf("department") > -1) {
      const sDept = oSelectedData.Department || oSelectedData.department;
      sTitle = "Associates in: " + sDept;
      aFilteredRecords = oRawData.associates.filter(function (a) { return a.department === sDept; });
    } else if (sChartId.indexOf("location") > -1) {
      const sLoc = oSelectedData.Location || oSelectedData.location;
      sTitle = "Associates in: " + sLoc;
      aFilteredRecords = oRawData.associates.filter(function (a) { return a.location === sLoc; });
    } else if (sChartId.indexOf("projectType") > -1) {
      const sType = oSelectedData["Project Type"] || oSelectedData.projectType;
      sTitle = "Projects of Type: " + sType;
      aFilteredRecords = oRawData.projects.filter(function (p) { return p.projectType === sType; });
    } else if (sChartId.indexOf("experience") > -1) {
      const sRange = oSelectedData.Range || oSelectedData.range;
      sTitle = "Associates with Experience: " + sRange;
      aFilteredRecords = oRawData.associates.filter(function (a) {
        const yrs = a.yearsOfExperience || 0;
        if (sRange === "0-3 Years") return yrs <= 3;
        if (sRange === "4-7 Years") return yrs >= 4 && yrs <= 7;
        if (sRange === "8-12 Years") return yrs >= 8 && yrs <= 12;
        return yrs >= 13;
      });
    }

    _showDrillDownDialog(sTitle, aFilteredRecords, sChartId);
  }

  /**
   * Shows popup dialog with drill-down records
   */
  function _showDrillDownDialog(sTitle, aRecords, sChartId) {
    if (_oDrillDownDialog) {
      _oDrillDownDialog.destroy();
    }

    // Determine columns based on data type
    let aColumns = [];
    let oCellTemplate;

    if (sChartId.indexOf("skills") > -1 || sChartId.indexOf("proficiency") > -1) {
      aColumns = [
        new Column({ header: new Label({ text: "Skill Name" }) }),
        new Column({ header: new Label({ text: "Category" }) }),
        new Column({ header: new Label({ text: "Proficiency" }) }),
        new Column({ header: new Label({ text: "Years Exp." }) })
      ];
      oCellTemplate = new ColumnListItem({
        cells: [
          new Text({ text: "{skillName}" }),
          new Text({ text: "{skillCategory}" }),
          new Text({ text: "{proficiencyLevel}" }),
          new Text({ text: "{yearsOfExperience}" })
        ]
      });
    } else if (sChartId.indexOf("projectType") > -1) {
      aColumns = [
        new Column({ header: new Label({ text: "Project" }) }),
        new Column({ header: new Label({ text: "Client" }) }),
        new Column({ header: new Label({ text: "Role" }) }),
        new Column({ header: new Label({ text: "Type" }) }),
        new Column({ header: new Label({ text: "Current" }) })
      ];
      oCellTemplate = new ColumnListItem({
        cells: [
          new Text({ text: "{projectName}" }),
          new Text({ text: "{clientName}" }),
          new Text({ text: "{role}" }),
          new Text({ text: "{projectType}" }),
          new Text({ text: "{isCurrent}" })
        ]
      });
    } else {
      aColumns = [
        new Column({ header: new Label({ text: "Employee ID" }) }),
        new Column({ header: new Label({ text: "Name" }) }),
        new Column({ header: new Label({ text: "Designation" }) }),
        new Column({ header: new Label({ text: "Department" }) }),
        new Column({ header: new Label({ text: "Location" }) }),
        new Column({ header: new Label({ text: "Experience" }) })
      ];
      oCellTemplate = new ColumnListItem({
        cells: [
          new Text({ text: "{employeeId}" }),
          new Text({ text: "{firstName} {lastName}" }),
          new Text({ text: "{designation}" }),
          new Text({ text: "{department}" }),
          new Text({ text: "{location}" }),
          new Text({ text: "{yearsOfExperience}" })
        ]
      });
    }

    const oTable = new Table({
      columns: aColumns,
      items: { path: "/records", template: oCellTemplate }
    });

    const oModel = new JSONModel({ records: aRecords });
    oTable.setModel(oModel);

    _oDrillDownDialog = new Dialog({
      title: sTitle + " (" + aRecords.length + " records)",
      contentWidth: "60rem",
      contentHeight: "24rem",
      resizable: true,
      draggable: true,
      content: [oTable],
      endButton: new Button({
        text: "Close",
        press: function () { _oDrillDownDialog.close(); }
      })
    });

    _oDrillDownDialog.open();
  }

  /**
   * Builds and shows the full dashboard dialog
   */
  async function _openDashboardDialog(oModel) {
    if (_oDashboardDialog) {
      _oDashboardDialog.open();
      return;
    }

    // Fetch and aggregate data
    const rawData = await _fetchDashboardData(oModel);
    const kpiData = _buildKPIData(rawData);

    // Create dashboard model
    const oDashModel = new JSONModel(kpiData);

    // Summary KPI tiles
    const oSummaryBox = new HBox({
      justifyContent: "SpaceBetween",
      items: [
        new VBox({ items: [new Title({ text: String(kpiData.summary.totalAssociates), level: "H1" }), new Text({ text: "Total Associates" })] }).addStyleClass("sapUiSmallMargin"),
        new VBox({ items: [new Title({ text: String(kpiData.summary.totalSkills), level: "H1" }), new Text({ text: "Total Skills" })] }).addStyleClass("sapUiSmallMargin"),
        new VBox({ items: [new Title({ text: String(kpiData.summary.activeProjects), level: "H1" }), new Text({ text: "Active Projects" })] }).addStyleClass("sapUiSmallMargin"),
        new VBox({ items: [new Title({ text: String(kpiData.summary.totalCerts), level: "H1" }), new Text({ text: "Certifications" })] }).addStyleClass("sapUiSmallMargin")
      ]
    }).addStyleClass("sapUiSmallMarginBottom");

    // Create charts
    const oSkillsCatChart = _createChart("dashChart_skillsByCategory", "donut",
      [{ name: "Category", field: "category" }],
      [{ name: "Count", field: "count" }],
      "Skills by Category"
    );
    oSkillsCatChart.setModel(new JSONModel(kpiData.skillsByCategoryData));

    const oProfChart = _createChart("dashChart_proficiency", "bar",
      [{ name: "Level", field: "level" }],
      [{ name: "Count", field: "count" }],
      "Proficiency Distribution"
    );
    oProfChart.setModel(new JSONModel(kpiData.proficiencyData));

    const oDeptChart = _createChart("dashChart_department", "column",
      [{ name: "Department", field: "department" }],
      [{ name: "Count", field: "count" }],
      "Associates by Department"
    );
    oDeptChart.setModel(new JSONModel(kpiData.departmentData));

    const oLocChart = _createChart("dashChart_location", "pie",
      [{ name: "Location", field: "location" }],
      [{ name: "Count", field: "count" }],
      "Associates by Location"
    );
    oLocChart.setModel(new JSONModel(kpiData.locationData));

    const oProjTypeChart = _createChart("dashChart_projectType", "column",
      [{ name: "Project Type", field: "projectType" }],
      [{ name: "Count", field: "count" }],
      "Projects by Type"
    );
    oProjTypeChart.setModel(new JSONModel(kpiData.projectTypeData));

    const oExpChart = _createChart("dashChart_experience", "bar",
      [{ name: "Range", field: "range" }],
      [{ name: "Count", field: "count" }],
      "Experience Distribution"
    );
    oExpChart.setModel(new JSONModel(kpiData.experienceData));

    // IconTabBar for organizing charts
    const oTabBar = new IconTabBar({
      expandable: false,
      items: [
        new IconTabFilter({
          text: "Skills Overview",
          icon: "sap-icon://education",
          content: [
            new HBox({
              items: [
                new VBox({ items: [oSkillsCatChart], width: "50%" }),
                new VBox({ items: [oProfChart], width: "50%" })
              ]
            })
          ]
        }),
        new IconTabFilter({
          text: "Team Distribution",
          icon: "sap-icon://group",
          content: [
            new HBox({
              items: [
                new VBox({ items: [oDeptChart], width: "50%" }),
                new VBox({ items: [oLocChart], width: "50%" })
              ]
            })
          ]
        }),
        new IconTabFilter({
          text: "Projects & Experience",
          icon: "sap-icon://project-definition-triangle-2",
          content: [
            new HBox({
              items: [
                new VBox({ items: [oProjTypeChart], width: "50%" }),
                new VBox({ items: [oExpChart], width: "50%" })
              ]
            })
          ]
        })
      ]
    });

    _oDashboardDialog = new Dialog({
      title: "Skill Matrix Dashboard - KPI Analytics",
      contentWidth: "75rem",
      contentHeight: "36rem",
      resizable: true,
      draggable: true,
      content: [oSummaryBox, oTabBar],
      endButton: new Button({
        text: "Close",
        press: function () { _oDashboardDialog.close(); }
      })
    });

    _oDashboardDialog.setModel(oDashModel, "dashboard");
    _oDashboardDialog.open();
  }

  return {
    /**
     * Custom action: Open Dashboard (full-screen dialog from toolbar button)
     */
    onOpenDashboard: function (oEvent) {
      const oSource = oEvent.getSource();
      let oModel;

      // Walk up to find the OData model
      let oControl = oSource;
      while (oControl && !oModel) {
        oModel = oControl.getModel();
        oControl = oControl.getParent();
      }

      if (oModel) {
        _openDashboardDialog(oModel);
      }
    },

    /**
     * Custom action: Open Dashboard as popup overlay on list report
     */
    onOpenDashboardPopup: function (oEvent) {
      const oSource = oEvent.getSource();
      let oModel;

      let oControl = oSource;
      while (oControl && !oModel) {
        oModel = oControl.getModel();
        oControl = oControl.getParent();
      }

      if (oModel) {
        _openDashboardDialog(oModel);
      }
    }
  };
});
