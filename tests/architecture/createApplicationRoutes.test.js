const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createApplicationRoutes
} = require("../../src/routes/createApplicationRoutes");

function createHandler() {
    return function handler() {};
}

function createRouterFactory() {
    const routers = [];

    function createRouter() {
        const calls = [];

        const router = {
            calls,
            use(...args) {
                calls.push({ method: "use", args });
            },
            get(...args) {
                calls.push({ method: "get", args });
            },
            post(...args) {
                calls.push({ method: "post", args });
            },
            put(...args) {
                calls.push({ method: "put", args });
            },
            patch(...args) {
                calls.push({ method: "patch", args });
            },
            delete(...args) {
                calls.push({ method: "delete", args });
            }
        };

        routers.push(router);
        return router;
    }

    return { createRouter, routers };
}

function setup(overrides = {}) {
    const { createRouter, routers } = createRouterFactory();

    const controllers = {
        authController: {
            register: createHandler(),
            login: createHandler()
        },
        projectController: {
            getAllProjects: createHandler(),
            getProjectById: createHandler(),
            createProject: createHandler(),
            updateProject: createHandler(),
            deleteProject: createHandler()
        },
        serviceController: {
            getAllServices: createHandler(),
            getService: createHandler(),
            createService: createHandler()
        },
        userController: {
            profile: createHandler(),
            updateProfile: createHandler(),
            getUsers: createHandler(),
            getUser: createHandler(),
            updateUser: createHandler(),
            deleteUser: createHandler()
        },
        dashboardController: {
            getDashboard: createHandler()
        }
    };

    const middleware = {
        authenticate: createHandler(),
        adminOnly: createHandler(),
        validate: createHandler(),
        validateProject: createHandler(),
        validateService: createHandler(),
        validateUserUpdate: createHandler(),
        validateUserProfileUpdate: createHandler()
    };

    const dependencies = {
        controllers,
        middleware,
        config: { version: "0.7.0" },
        createRouter,
        ...overrides
    };

    return {
        dependencies,
        controllers,
        middleware,
        routers
    };
}

test("rejects missing controllers", () => {
    const { dependencies } = setup({ controllers: undefined });

    assert.throws(
        () => createApplicationRoutes(dependencies),
        /controllers are required/i
    );
});

test("rejects missing middleware", () => {
    const { dependencies } = setup({ middleware: undefined });

    assert.throws(
        () => createApplicationRoutes(dependencies),
        /middleware is required/i
    );
});

test("rejects missing config", () => {
    const { dependencies } = setup({ config: undefined });

    assert.throws(
        () => createApplicationRoutes(dependencies),
        /config is required/i
    );
});

test("composes all feature routers and the API v1 root router", () => {
    const { dependencies, routers } = setup();

    const rootRouter = createApplicationRoutes(dependencies);

    assert.equal(routers.length, 6);
    assert.equal(rootRouter, routers[5]);

    assert.deepEqual(
        rootRouter.calls.slice(0, 5).map(call => call.args[0]),
        ["/auth", "/users", "/projects", "/services", "/dashboard"]
    );
});

test("preserves project and service route middleware order", () => {
    const { dependencies, middleware, routers } = setup();

    createApplicationRoutes(dependencies);

    const projectRouter = routers[1];
    const serviceRouter = routers[2];

    const projectPost = projectRouter.calls.find(
        call => call.method === "post"
    );

    const servicePost = serviceRouter.calls.find(
        call => call.method === "post"
    );

    assert.deepEqual(projectPost.args.slice(1, 5), [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validateProject,
        middleware.validate
    ]);

    assert.deepEqual(servicePost.args.slice(1, 5), [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validate,
        middleware.validateService
    ]);
});

test("preserves authenticated dashboard route", () => {
    const { dependencies, middleware, controllers, routers } = setup();

    createApplicationRoutes(dependencies);

    const dashboardRouter = routers[4];

    assert.deepEqual(dashboardRouter.calls[0].args, [
        "/",
        middleware.authenticate,
        controllers.dashboardController.getDashboard
    ]);
});
