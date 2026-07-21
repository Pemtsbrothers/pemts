const dashboardService = require("../services/dashboardService");

// =====================================
// Dashboard Statistics
// =====================================

async function getDashboard(req, res) {
    try {
        const stats = await dashboardService.getDashboardStats();

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
}

module.exports = {
    getDashboard
};