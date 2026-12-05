const serviceService = require("../services/serviceService");
const asyncHandler = require("../utils/asyncHandler");
const { createServiceController } = require("./serviceControllerFactory");

module.exports = createServiceController({
    serviceService,
    asyncHandler
});
