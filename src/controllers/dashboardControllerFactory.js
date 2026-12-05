function createDashboardController({
    dashboardService,
    asyncHandler
} = {}) {
    if (!dashboardService || !asyncHandler) {
        throw new TypeError(
            "Dashboard service and async handler are required."
        );
    }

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

    return { getDashboard };
}

module.exports = { createDashboardController };
