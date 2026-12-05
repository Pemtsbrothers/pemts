const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createControllers
} = require("../../src/controllers/createControllers");

function createServices() {
    return {
        authService: {
            registerUser: async () => ({ id: 1 }),
            loginUser: async () => ({ id: 1 })
        },
        projectService: {
            getAllProjects: async () => [],
            getProjectById: async () => null,
            createProject: async () => ({ id: 1 }),
            updateProject: async () => null,
            deleteProject: async () => false
        },
        serviceService: {
            getServices: async () => [],
            getService: async () => null,
            createService: async () => ({ id: 1 })
        },
        userService: {
            getUser: async () => ({ id: 1 }),
            updateUserProfile: async () => ({ id: 1 }),
            getUsers: async () => [],
            updateUser: async () => ({ id: 1 }),
            deleteUser: async () => true
        },
        dashboardService: {
            getDashboardStats: async () => ({
                totalUsers: 1,
                totalProjects: 1
            })
        }
    };
}

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

function createFixture() {
    const responses = [];

    const successResponse = (...args) => {
        responses.push(args);
        return args;
    };

    const controllers = createControllers({
        services: createServices(),
        asyncHandler: handler => handler,
        successResponse
    });

    return { controllers, responses };
}

test("rejects missing application services", () => {
    assert.throws(
        () => createControllers(),
        /Application services are required/
    );
});

test("rejects incomplete service collections", () => {
    assert.throws(
        () => createControllers({
            services: {},
            asyncHandler: handler => handler,
            successResponse: () => {}
        }),
        /Missing application services/
    );
});

test("rejects a missing async handler", () => {
    assert.throws(
        () => createControllers({
            services: createServices(),
            successResponse: () => {}
        }),
        /async handler is required/
    );
});

test("rejects a missing success response helper", () => {
    assert.throws(
        () => createControllers({
            services: createServices(),
            asyncHandler: handler => handler
        }),
        /success response helper is required/
    );
});

test("composes all five controllers", () => {
    const { controllers } = createFixture();

    assert.deepEqual(Object.keys(controllers), [
        "authController",
        "projectController",
        "serviceController",
        "userController",
        "dashboardController"
    ]);

    assert.equal(typeof controllers.authController.register, "function");
    assert.equal(typeof controllers.projectController.getAllProjects, "function");
    assert.equal(typeof controllers.serviceController.getAllServices, "function");
    assert.equal(typeof controllers.userController.profile, "function");
    assert.equal(typeof controllers.dashboardController.getDashboard, "function");
});

test("composed controllers delegate to their injected services", async () => {
    const { controllers, responses } = createFixture();

    const authRes = createResponse();
    await controllers.authController.register({ body: {} }, authRes);
    assert.equal(authRes.statusCode, 201);

    const projectRes = createResponse();
    await controllers.projectController.getAllProjects({}, projectRes);
    assert.equal(projectRes.statusCode, 200);

    const serviceRes = createResponse();
    await controllers.serviceController.getAllServices({}, serviceRes);
    assert.equal(serviceRes.statusCode, 200);

    const userRes = createResponse();
    await controllers.userController.profile(
        { user: { id: 1 } },
        userRes
    );
    assert.equal(responses.length, 1);
    assert.equal(responses[0][2], "Profile retrieved successfully.");

    const dashboardRes = createResponse();
    await controllers.dashboardController.getDashboard({}, dashboardRes);
    assert.equal(dashboardRes.statusCode, 200);
});
