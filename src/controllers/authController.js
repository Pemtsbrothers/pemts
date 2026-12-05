const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");
const { createAuthController } = require("./authControllerFactory");

module.exports = createAuthController({
    authService,
    asyncHandler
});
