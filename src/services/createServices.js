const { createProjectService } = require("./projectServiceFactory");
const { createServiceService } = require("./serviceServiceFactory");
const { createUserService } = require("./userServiceFactory");
const { createDashboardService } = require("./dashboardServiceFactory");
const { createAuthService } = require("./authServiceFactory");

function createServices(models, dependencies = {}) {
    if (!models || typeof models !== "object") {
        throw new TypeError("Database models are required.");
    }

    const {
        userModel,
        projectModel,
        serviceModel
    } = models;

    if (!userModel || !projectModel || !serviceModel) {
        throw new TypeError(
            "User, project, and service models are required."
        );
    }

    const bcrypt = dependencies.bcrypt || require("bcrypt");
    const generateToken =
        dependencies.generateToken ||
        require("../utils/jwt").generateToken;
    const validateRegistration =
        dependencies.validateRegistration ||
        require("../utils/validator").validateRegistration;

    return {
        projectService: createProjectService(projectModel),
        serviceService: createServiceService(serviceModel),
        userService: createUserService(userModel),
        dashboardService: createDashboardService({
            userModel,
            projectModel
        }),
        authService: createAuthService({
            userModel,
            bcrypt,
            generateToken,
            validateRegistration
        })
    };
}

module.exports = { createServices };
