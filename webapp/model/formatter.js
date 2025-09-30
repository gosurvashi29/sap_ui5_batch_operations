sap.ui.define([
     
], function (){
    "use strict";
    return{
        formatName:function(Name){
            return "Er "+Name;
        },
        colorSkill:function(Skill){
            if(Skill==="Python"){
                return "Error";
            }
            else if(Skill === "JAVA"){
                return "Success";
            }
        },
         colorStatus:function(Status){
            if(Status==="CONTRACTUAL"){
                return "Error";
            }
            else if(Status === "PERMANENT"){
                return "Success";
            }
        },
        formatDate:function(Doj){
            var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern:"dd-MM-yyyy"
            }, sap.ui.getCore().getConfiguration().getLocale());
            return oDateFormat.format(new Date(Doj));
        },
        formatDateWhileFilter:function(Doj){
            var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern:"yyyy-MM-dd"
            }, sap.ui.getCore().getConfiguration().getLocale());
            return oDateFormat.format(new Date(Doj));
        },
        formatDateForCreateNupdate:function(Doj){
             var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                pattern:"yyyy-MM-dd"
            }, sap.ui.getCore().getConfiguration().getLocale());
            return oDateFormat.format(new Date(Doj));
        }
    };
});