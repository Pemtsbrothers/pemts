const userModel = require("../models/userModel");
const projectModel = require("../models/projectModel");
const {
    createDashboardService
} = require("./dashboardServiceFactory");

module.exports = createDashboardService({
    userModel,
    projectModel
});
