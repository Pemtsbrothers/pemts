const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createApplication
} = require("../../src/createApplication");

function handler() {
    return function injectedHandler() {};
}

function createRouter() {
    return {
        use() {},
        get() {},
        post() {},
        put() {},
        patch() {},
        delete() {}
    };
}

function createDependencies() {
    const database = {
        query: async () => [],
        execute: async () => ({ changes: 0 }),
        transaction: async callback => callback(),
        close: async () => {}
    };

    return {
        database,

        applicationConfig: {
            appName: "PEMTS Test",
            version: "0.7.0",
            port: 3000
        },

        serviceDependencies: {
            bcrypt: {
                hash: async value => value,
                compare: async () => true
            },
            generateToken: () => "test-token",
            validateRegistration: () => ({ valid: true })
        },

        middlewareDependencies: {
            authenticate: handler(),
            adminOnly: handler(),
            validate: handler(),
            validateProject: handler(),
            validateService: handler(),
            validateUserUpdate: handler(),
            validateUserProfileUpdate: handler()
        },

        applicationDependencies: {
            asyncHandler: fn => fn,
            successResponse: handler()
        },

        routeDependencies: {
            createRouter
        },

        appDependencies: {
            express: Object.assign(
                function express() {
                    return {
                        use() {},
                        get() {}
                    };
                },
                {
                    json: () => handler(),
                    urlencoded: () => handler(),
                    static: () => handler()
                }
            ),
            helmet: () => handler(),
            cors: () => handler(),
            rateLimit: () => handler(),
            swaggerUi: {
                serve: handler(),
                setup: () => handler()
            },
            swaggerSpec: {},
            apiRoutes: handler(),
            errorHandler: handler(),
            fs: {
                readFile: async () => ""
            }
        }
    };
}

test("rejects a missing database adapter", () => {
    assert.throws(
        () => createApplication(),
        /initialized database adapter/i
    );
});

test("rejects a database without execute", () => {
    assert.throws(
        () => createApplication({
            database: {}
        }),
        /initialized database adapter/i
    );
});

test("builds models, services, controllers, routes and app", () => {
    const dependencies = createDependencies();

    const result = createApplication(dependencies);

    assert.ok(result.app);

    assert.ok(result.models.userModel);
    assert.ok(result.models.projectModel);
    assert.ok(result.models.serviceModel);

    assert.ok(result.services.authService);
    assert.ok(result.services.dashboardService);

    assert.ok(result.controllers.authController);
    assert.ok(result.controllers.dashboardController);

    assert.ok(result.routes.v1Routes);
});
