const serviceModel = require("../models/serviceModel");
const { createServiceService } = require("./serviceServiceFactory");

module.exports = createServiceService(serviceModel);
