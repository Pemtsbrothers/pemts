const dashboardController = require("../controllers/dashboardController");
const authenticate = require("../middleware/authMiddleware");
const {
    createDashboardRoutes
} = require("./dashboardRoutesFactory");

module.exports = createDashboardRoutes({
    dashboardController,
    authenticate
});
