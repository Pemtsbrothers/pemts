const dashboardService = require("../services/dashboardService");
const asyncHandler = require("../utils/asyncHandler");
const { createDashboardController } = require("./dashboardControllerFactory");

module.exports = createDashboardController({
    dashboardService,
    asyncHandler
});
