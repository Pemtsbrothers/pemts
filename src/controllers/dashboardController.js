const dashboardService = require("../services/dashboardService");

// =====================================
// Dashboard Controller
// =====================================

const getDashboard = async (req, res, next) => {

    try {

        const stats = await dashboardService.getDashboardStats();

        res.status(200).json({
            success: true,
            message: "Dashboard loaded successfully.",
            data: stats
        });

    } catch (error) {
        next(error);
    }

};

module.exports = {
    getDashboard
};
