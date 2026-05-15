sap.ui.define([
  "sap/ui/core/mvc/ControllerExtension",
  "sap/ui/model/json/JSONModel",
  "sap/viz/ui5/controls/VizFrame",
  "sap/viz/ui5/data/FlattenedDataset",
  "sap/viz/ui5/data/DimensionDefinition",
  "sap/viz/ui5/data/MeasureDefinition",
  "sap/viz/ui5/controls/common/feeds/FeedItem"
], function (ControllerExtension, JSONModel, VizFrame, FlattenedDataset, DimensionDefinition, MeasureDefinition, FeedItem) {
  "use strict";

  // Globals for Object Page chart handlers
  window.skillmatrix = window.skillmatrix || {};
  window.skillmatrix.handlers = window.skillmatrix.handlers || {};

  window.skillmatrix.handlers.formatSkillCount = function (sValue) {
    return sValue ? String(sValue) : "0";
  };

  return ControllerExtension.extend("skill.matrix.associates.ext.controller.ObjectPageExt", {
    override: {
      onAfterRendering: function () {
        // Load skill chart data after the page is rendered
        const that = this;
        setTimeout(function () {
          that._loadSkillCharts();
        }, 1000);
      },

      routing: {
        onAfterBinding: function () {
          const that = this;
          setTimeout(function () {
            that._loadSkillCharts();
          }, 1500);
        }
      }
    },

    _loadSkillCharts: async function () {
      try {
        const oView = this.base.getView();
        if (!oView) return;

        const oBindingContext = oView.getBindingContext();
        if (!oBindingContext) return;

        const sPath = oBindingContext.getPath();
        const oModel = oView.getModel();
        const sServiceUrl = oModel.getServiceUrl();
        const sAssociateId = oBindingContext.getProperty("ID");

        if (!sAssociateId) return;

        // Fetch skills for this associate
        const oResponse = await fetch(
          sServiceUrl + "AssociateSkills?$filter=associate_ID eq " + sAssociateId + " and IsActiveEntity eq true",
          { headers: { "Accept": "application/json" } }
        );
        const oData = await oResponse.json();
        const aSkills = oData.value || [];

        if (aSkills.length === 0) return;

        // Aggregate skills by category
        const oCatCount = {};
        aSkills.forEach(function (s) {
          oCatCount[s.skillCategory] = (oCatCount[s.skillCategory] || 0) + 1;
        });
        const aSkillCatData = Object.keys(oCatCount).map(function (k) {
          return { category: k, count: oCatCount[k] };
        });

        // Aggregate by proficiency
        const oProfCount = {};
        aSkills.forEach(function (s) {
          oProfCount[s.proficiencyLevel] = (oProfCount[s.proficiencyLevel] || 0) + 1;
        });
        const aProfData = Object.keys(oProfCount).map(function (k) {
          return { level: k, count: oProfCount[k] };
        });

        // Set data on the custom section's VizFrame placeholders
        const oSkillChartModel = new JSONModel(aSkillCatData);
        const oProfChartModel = new JSONModel(aProfData);

        // Find vizframes in the view by their stable IDs
        const aControls = oView.findAggregatedObjects(true, function (oCtrl) {
          return oCtrl.getId && oCtrl.getId().indexOf("opSkillCatChart") > -1;
        });

        if (aControls.length > 0) {
          aControls[0].setModel(oSkillChartModel);
        }

        const aProfControls = oView.findAggregatedObjects(true, function (oCtrl) {
          return oCtrl.getId && oCtrl.getId().indexOf("opProfChart") > -1;
        });

        if (aProfControls.length > 0) {
          aProfControls[0].setModel(oProfChartModel);
        }
      } catch (oError) {
        // Silently handle errors - charts are optional enhancement
        console.warn("ObjectPageExt: Could not load skill charts", oError);
      }
    }
  });
});
