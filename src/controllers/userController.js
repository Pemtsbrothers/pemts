const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { createUserController } = require("./userControllerFactory");

module.exports = createUserController({
    userService,
    asyncHandler,
    successResponse
});
