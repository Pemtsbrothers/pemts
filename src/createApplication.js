const { createModels } = require("./models/createModels");
const { createServices } = require("./services/createServices");
const { createControllers } = require("./controllers/createControllers");
const {
    createApplicationRoutes
} = require("./routes/createApplicationRoutes");
const { createApp } = require("./createApp");

const config = require("./config/config");

function createApplication({
    database,
    applicationConfig = config,
    serviceDependencies = {},
    middlewareDependencies = {},
    applicationDependencies = {},
    routeDependencies = {},
    appDependencies = {}
} = {}) {
    if (!database || typeof database.execute !== "function") {
        throw new TypeError(
            "An initialized database adapter is required."
        );
    }

    // Load production middleware lazily unless injected.
    const authenticate =
        middlewareDependencies.authenticate ||
        require("./middleware/authMiddleware");

    const adminOnly =
        middlewareDependencies.adminOnly ||
        require("./middleware/adminMiddleware");

    const validate =
        middlewareDependencies.validate ||
        require("./middleware/validationMiddleware");

    const validateProject =
        middlewareDependencies.validateProject ||
        require("./validators/projectValidator");

    const validateService =
        middlewareDependencies.validateService ||
        require("./validators/serviceValidator");

    const userValidators =
        middlewareDependencies.userValidators ||
        require("./validators/userValidator");

    const validateUserUpdate =
        middlewareDependencies.validateUserUpdate ||
        userValidators.validateUserUpdate;

    const validateUserProfileUpdate =
        middlewareDependencies.validateUserProfileUpdate ||
        userValidators.validateUserProfileUpdate;

    const asyncHandler =
        applicationDependencies.asyncHandler ||
        require("./utils/asyncHandler");

    const successResponse =
        applicationDependencies.successResponse ||
        require("./utils/apiResponse").successResponse;

    const models = createModels(database);

    const services = createServices(
        models,
        serviceDependencies
    );

    const controllers = createControllers({
        services,
        asyncHandler,
        successResponse
    });

    const v1Routes = createApplicationRoutes({
        controllers,
        middleware: {
            authenticate,
            adminOnly,
            validate,
            validateProject,
            validateService,
            validateUserUpdate,
            validateUserProfileUpdate
        },
        config: applicationConfig,
        createRouter: routeDependencies.createRouter
    });

    const app = createApp({
        ...appDependencies,
        config: applicationConfig,
        v1Routes
    });

    return {
        app,
        models,
        services,
        controllers,
        routes: {
            v1Routes
        }
    };
}

module.exports = { createApplication };
