const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const userController = require("../controllers/userController");

const {
    validateUserUpdate,
    validateUserProfileUpdate
} = require("../validators/userValidator");

const { createUserRoutes } = require("./userRoutesFactory");

module.exports = createUserRoutes({
    userController,
    authenticate,
    adminOnly,
    validateUserUpdate,
    validateUserProfileUpdate
});
