const projectModel = require("../models/projectModel");
const { createProjectService } = require("./projectServiceFactory");

module.exports = createProjectService(projectModel);
