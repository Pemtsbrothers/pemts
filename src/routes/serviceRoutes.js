const serviceController = require("../controllers/serviceController");

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const validate = require("../middleware/validationMiddleware");
const validateService = require("../validators/serviceValidator");

const { createServiceRoutes } = require("./serviceRoutesFactory");

module.exports = createServiceRoutes({
    serviceController,
    authenticate,
    adminOnly,
    validate,
    validateService
});
