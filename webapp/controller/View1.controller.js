sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "batchoperations/model/formatter",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, formatter, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("batchoperations.controller.View1", {
        f: formatter,

        onInit: function () {
        
            var batchModel = new sap.ui.model.json.JSONModel({
            aEmployees: []
});
this.getView().setModel(batchModel, "batchModel");
        },

        uploadButtonPress: function (oEvent) {
            const model = this.getView().getModel("tableData");
            model.setData(oEvent.getParameter("payload"));
        },

        onSelectFile: function (oEvent) {
            var selfFile = oEvent.getParameter("files")[0];

            if (selfFile) {
                this.readXLContentIntoJSONArray(selfFile);
            } else {
                MessageToast.show("No file selected.");
            }
        },

      onSubmitBatchReq: function () {
    var batchModel = this.getOwnerComponent().getModel("batchModel");

    if (!batchModel) {
        MessageToast.show("Batch model not initialized.");
        return;
    }

    var aEmployees = batchModel.getData().aEmployees || [];

    if (!aEmployees.length) {
        MessageToast.show("No employees found to submit.");
        return;
    }

    var oModel = this.getOwnerComponent().getModel();
    var aDeferredGroups = oModel.getDeferredGroups().concat(["CreateGrp"]);
    oModel.setDeferredGroups(aDeferredGroups);

    for (var i = 0; i < aEmployees.length; i++) {
        //aEmployees[i].Doj = this.f.formatDateForCreateNUpdate(aEmployees[i].Doj);
        
        aEmployees[i].Rating = parseInt(aEmployees[i].Rating);

        if (aEmployees[i].Designation) {
        aEmployees[i].Desig = aEmployees[i].Designation;
        delete aEmployees[i].Designation;
    }
    if (aEmployees[i].Doj) {
    let date = new Date(aEmployees[i].Doj);
    if (!isNaN(date.getTime())) {
        // Format as string only
        aEmployees[i].Doj = date.toISOString().split("T")[0];  // "2025-09-30"
    } else {
        aEmployees[i].Doj = ""; // or handle empty
    }
}
    if (aEmployees[i].Rating) {
    aEmployees[i].Rating = String(aEmployees[i].Rating).trim();
}

        oModel.create("/EmployeeSet", aEmployees[i], {
            groupId: "CreateGrp"
        });
    }

    oModel.submitChanges({
        groupId: "CreateGrp",
        success: function () {
            MessageToast.show("Batch request submitted successfully.");
        },
        error: function () {
            MessageToast.show("Error submitting batch request.");
        }
    });
      },

        onFileChange: function (oEvent) {
            var oFile = oEvent.getParameter("files")[0];
              var selfFile = oEvent.getParameter("files")[0];

            if (selfFile) {
                this.readXLContentIntoJSONArray(selfFile);
            } else {
                MessageToast.show("No file selected.");
            }

            if (oFile) {
                var reader = new FileReader();
                reader.onload = function (e) {
                    var data = e.target.result;
                    var workbook = XLSX.read(data, { type: "binary" });
                    var sheetName = workbook.SheetNames[0];
                    var worksheet = workbook.Sheets[sheetName];
                    var jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                    this._populateTable(jsonData);
                }.bind(this);
                reader.readAsBinaryString(oFile);
            }
        },

        _populateTable: function (aData) {
            var oModel = new JSONModel({ rows: aData });
            this.getView().setModel(oModel, "tableData");

            var oTable = this.byId("dataTable");
            var oBinding = oTable.getBinding("items");

            if (oBinding) {
                oBinding.refresh();
            }
        },

        readXLContentIntoJSONArray: function (file) {
            var that = this;
            var aResults = [];

            if (file && window.FileReader) {
                var reader = new FileReader();
                reader.onload = function (e) {
                    var data = e.target.result;
                    var workbook = XLSX.read(data, { type: "binary" });

                    workbook.SheetNames.forEach(function (sheetName) {
                        aResults = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName]);

                        // Convert Doj field to Date object if it is a string
                        aResults.forEach(function (row) {
                            if (row.Doj && typeof row.Doj === "string") {
                                row.Doj = new Date(row.Doj);
                            }
                        });

                        var model = that.getOwnerComponent().getModel("batchModel");
                        if (model) {
                            model.getData().aEmployees = aResults;
                            model.refresh(true);
                            MessageToast.show("File processed successfully.");
                        } else {
                            MessageToast.show("Batch model not found.");
                        }
                    });
                };

                reader.onerror = function (ex) {
                    console.log("Error reading file:", ex);
                    MessageToast.show("Error reading file.");
                };

                reader.readAsBinaryString(file);
            } else {
                MessageToast.show("FileReader is not supported in your browser.");
            }
        }
    });
});
