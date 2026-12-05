const projectService = require("../services/projectService");
const asyncHandler = require("../utils/asyncHandler");
const { createProjectController } = require("./projectControllerFactory");

module.exports = createProjectController({
    projectService,
    asyncHandler
});
