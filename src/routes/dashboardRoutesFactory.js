/**
 * Creates the dashboard router from injected dependencies.
 */
function createDashboardRoutes({
    dashboardController,
    authenticate,
    createRouter = () => require("express").Router()
} = {}) {
    if (
        !dashboardController ||
        typeof dashboardController.getDashboard !== "function"
    ) {
        throw new TypeError(
            "A dashboard controller with getDashboard is required."
        );
    }

    if (typeof authenticate !== "function") {
        throw new TypeError("An authenticate middleware is required.");
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("createRouter must be a function.");
    }

    const router = createRouter();

    if (!router || typeof router.get !== "function") {
        throw new TypeError("createRouter must return a compatible router.");
    }

    /**
     * @swagger
     * tags:
     *   - name: Dashboard
     *     description: Dashboard statistics and system overview
     */

    /**
     * @swagger
     * /dashboard:
     *   get:
     *     summary: Get dashboard statistics
     *     tags: [Dashboard]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Dashboard statistics retrieved successfully
     *       401:
     *         description: Unauthorized
     */
    router.get(
        "/",
        authenticate,
        dashboardController.getDashboard
    );

    return router;
}

module.exports = { createDashboardRoutes };
