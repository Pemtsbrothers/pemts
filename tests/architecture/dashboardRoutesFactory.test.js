const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createDashboardRoutes
} = require("../../src/routes/dashboardRoutesFactory");

function createDependencies(overrides = {}) {
    const calls = [];

    const dashboardController = {
        getDashboard: function getDashboard() {}
    };

    const authenticate = function authenticate() {};

    const router = {
        get(...args) {
            calls.push(args);
        }
    };

    return {
        calls,
        dashboardController,
        authenticate,
        router,
        dependencies: {
            dashboardController,
            authenticate,
            createRouter: () => router,
            ...overrides
        }
    };
}

test("rejects a missing dashboard controller", () => {
    const { dependencies } = createDependencies({
        dashboardController: undefined
    });

    assert.throws(
        () => createDashboardRoutes(dependencies),
        /dashboard controller/i
    );
});

test("rejects an incomplete dashboard controller", () => {
    const { dependencies } = createDependencies({
        dashboardController: {}
    });

    assert.throws(
        () => createDashboardRoutes(dependencies),
        /dashboard controller/i
    );
});

test("rejects missing authentication middleware", () => {
    const { dependencies } = createDependencies({
        authenticate: undefined
    });

    assert.throws(
        () => createDashboardRoutes(dependencies),
        /authenticate middleware/i
    );
});

test("registers the existing dashboard route", () => {
    const {
        dependencies,
        calls,
        router,
        dashboardController,
        authenticate
    } = createDependencies();

    const result = createDashboardRoutes(dependencies);

    assert.equal(result, router);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], [
        "/",
        authenticate,
        dashboardController.getDashboard
    ]);
});

test("preserves authentication before the dashboard controller", () => {
    const {
        dependencies,
        calls,
        authenticate,
        dashboardController
    } = createDependencies();

    createDashboardRoutes(dependencies);

    const [, routeAuthenticate, handler] = calls[0];

    assert.equal(routeAuthenticate, authenticate);
    assert.equal(handler, dashboardController.getDashboard);
});
