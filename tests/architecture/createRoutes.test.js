const test = require("node:test");
const assert = require("node:assert/strict");

const { createRoutes } = require("../../src/routes/createRoutes");

function setup(overrides = {}) {
    const calls = [];

    const routeNames = [
        "authRoutes",
        "userRoutes",
        "projectRoutes",
        "serviceRoutes",
        "dashboardRoutes"
    ];

    const routes = Object.fromEntries(
        routeNames.map(name => [
            name,
            {
                name,
                use() {}
            }
        ])
    );

    const router = {
        use(...args) {
            calls.push({ method: "use", args });
        },
        get(...args) {
            calls.push({ method: "get", args });
        }
    };

    const dependencies = {
        ...routes,
        config: { version: "0.7.0" },
        createRouter: () => router,
        ...overrides
    };

    return { calls, routes, router, dependencies };
}

test("rejects a missing route router", () => {
    const { dependencies } = setup({ authRoutes: undefined });

    assert.throws(
        () => createRoutes(dependencies),
        /authRoutes/
    );
});

test("rejects missing configuration", () => {
    const { dependencies } = setup({ config: undefined });

    assert.throws(
        () => createRoutes(dependencies),
        /config/
    );
});

test("mounts all five routers at their existing paths and order", () => {
    const { calls, routes, router, dependencies } = setup();

    const result = createRoutes(dependencies);

    assert.equal(result, router);
    assert.deepEqual(
        calls.slice(0, 5).map(call => call.args),
        [
            ["/auth", routes.authRoutes],
            ["/users", routes.userRoutes],
            ["/projects", routes.projectRoutes],
            ["/services", routes.serviceRoutes],
            ["/dashboard", routes.dashboardRoutes]
        ]
    );
});

test("registers the API information endpoint at the root path", () => {
    const { calls, dependencies } = setup();

    createRoutes(dependencies);

    const rootRoute = calls[5];

    assert.equal(rootRoute.method, "get");
    assert.equal(rootRoute.args[0], "/");
    assert.equal(typeof rootRoute.args[1], "function");
});

test("returns the existing API information response", () => {
    const { calls, dependencies } = setup();

    createRoutes(dependencies);

    const handler = calls[5].args[1];
    let response;

    handler({}, {
        status(code) {
            response = { status: code };
            return this;
        },
        json(body) {
            response.body = body;
            return this;
        }
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "PEMTS Platform API");
    assert.deepEqual(response.body.data, {
        version: "0.7.0",
        status: "Running"
    });
    assert.ok(Number.isFinite(
        Date.parse(response.body.meta.timestamp)
    ));
});
