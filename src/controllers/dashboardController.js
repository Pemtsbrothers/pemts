const dashboardService = require("../services/dashboardService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Dashboard Statistics
// =====================================

const getDashboard = asyncHandler(async (req, res) => {

    const stats = await dashboardService.getDashboardStats();

    res.json({
        success: true,
        data: stats
    });

});

module.exports = {
    getDashboard
};