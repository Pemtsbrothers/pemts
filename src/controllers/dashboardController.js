const dashboardService = require("../services/dashboardService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Dashboard Statistics
// =====================================

const getDashboard = asyncHandler(async (req, res) => {

    const stats = await dashboardService.getDashboardStats();

    res.status(200).json({
        success: true,
        message: "Dashboard statistics retrieved successfully.",
        data: stats,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = {
    getDashboard
};