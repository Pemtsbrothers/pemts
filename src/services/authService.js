const bcrypt = require("bcrypt");

const userModel = require("../models/userModel");
const { generateToken } = require("../utils/jwt");
const { validateRegistration } = require("../utils/validator");
const { createAuthService } = require("./authServiceFactory");

module.exports = createAuthService({
    userModel,
    bcrypt,
    generateToken,
    validateRegistration
});
