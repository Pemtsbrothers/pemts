const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createServices
} = require("../../src/services/createServices");

function createDependencies() {
    const models = {
        userModel: {
            getAllUsers: async () => [],
            findUserById: async () => undefined,
            findUserByEmail: async () => undefined,
            createUser: async () => ({}),
            updateUser: async () => 1,
            updateUserProfile: async () => 1,
            deleteUser: async () => 1,
            countUsers: async () => 4
        },
        projectModel: {
            getAllProjects: async () => [],
            getProjectById: async () => undefined,
            createProject: async () => ({}),
            updateProject: async () => ({}),
            deleteProject: async () => true,
            countProjects: async () => 2
        },
        serviceModel: {
            getAllServices: async () => [],
            getServiceById: async () => undefined,
            createService: async () => ({})
        }
    };

    const dependencies = {
        bcrypt: {
            hash: async () => "hashed",
            compare: async () => true
        },
        generateToken: () => "test-token",
        validateRegistration: () => ({
            valid: true,
            message: null
        })
    };

    return { models, dependencies };
}

test("rejects missing models", () => {
    assert.throws(
        () => createServices(),
        { message: "Database models are required." }
    );
});

test("rejects incomplete model collections", () => {
    assert.throws(
        () => createServices({ userModel: {} }),
        {
            message: "User, project, and service models are required."
        }
    );
});

test("creates all five application services", () => {
    const { models, dependencies } = createDependencies();
    const services = createServices(models, dependencies);

    assert.deepEqual(Object.keys(services).sort(), [
        "authService",
        "dashboardService",
        "projectService",
        "serviceService",
        "userService"
    ]);
});

test("composed services use the supplied models", async () => {
    const { models, dependencies } = createDependencies();
    const services = createServices(models, dependencies);

    assert.deepEqual(await services.dashboardService.getDashboardStats(), {
        totalUsers: 4,
        totalProjects: 2
    });

    assert.deepEqual(await services.projectService.getAllProjects(), []);
    assert.deepEqual(await services.serviceService.getServices(), []);
    assert.deepEqual(await services.userService.getUsers(), []);
});

test("composed authentication service uses injected dependencies", async () => {
    const { models, dependencies } = createDependencies();
    const services = createServices(models, dependencies);

    const result = await services.authService.registerUser({
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    });

    assert.equal(result.token, "test-token");
});
