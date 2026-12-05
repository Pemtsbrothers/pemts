const userModel = require("../models/userModel");
const { createUserService } = require("./userServiceFactory");

module.exports = createUserService(userModel);
