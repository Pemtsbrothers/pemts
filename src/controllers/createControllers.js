const { createAuthController } = require("./authControllerFactory");
const { createProjectController } = require("./projectControllerFactory");
const { createServiceController } = require("./serviceControllerFactory");
const { createUserController } = require("./userControllerFactory");
const { createDashboardController } = require("./dashboardControllerFactory");

function createControllers({ services, asyncHandler, successResponse } = {}) {
    if (!services || typeof services !== "object") {
        throw new TypeError("Application services are required.");
    }

    const requiredServices = [
        "authService",
        "projectService",
        "serviceService",
        "userService",
        "dashboardService"
    ];

    const missing = requiredServices.filter(
        name => !services[name]
    );

    if (missing.length > 0) {
        throw new TypeError(
            `Missing application services: ${missing.join(", ")}`
        );
    }

    if (typeof asyncHandler !== "function") {
        throw new TypeError("An async handler is required.");
    }

    if (typeof successResponse !== "function") {
        throw new TypeError("A success response helper is required.");
    }

    return {
        authController: createAuthController({
            authService: services.authService,
            asyncHandler
        }),

        projectController: createProjectController({
            projectService: services.projectService,
            asyncHandler
        }),

        serviceController: createServiceController({
            serviceService: services.serviceService,
            asyncHandler
        }),

        userController: createUserController({
            userService: services.userService,
            asyncHandler,
            successResponse
        }),

        dashboardController: createDashboardController({
            dashboardService: services.dashboardService,
            asyncHandler
        })
    };
}

module.exports = { createControllers };
