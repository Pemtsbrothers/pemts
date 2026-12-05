const projectController = require("../controllers/projectController");

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const validate = require("../middleware/validationMiddleware");
const validateProject = require("../validators/projectValidator");

const { createProjectRoutes } = require("./projectRoutesFactory");

module.exports = createProjectRoutes({
    projectController,
    authenticate,
    adminOnly,
    validateProject,
    validate
});
