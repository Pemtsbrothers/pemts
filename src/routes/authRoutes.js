const authController = require("../controllers/authController");
const { createAuthRoutes } = require("./authRoutesFactory");

module.exports = createAuthRoutes({ authController });
