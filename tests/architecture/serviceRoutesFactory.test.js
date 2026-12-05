const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createServiceRoutes
} = require("../../src/routes/serviceRoutesFactory");

function createFixture() {
    const router = { stack: [] };

    for (const method of ["get", "post"]) {
        router[method] = function (path, ...handlers) {
            this.stack.push({ method, path, handlers });
            return this;
        };
    }

    const controller = {
        getAllServices() {},
        getService() {},
        createService() {}
    };

    const middleware = {
        authenticate() {},
        adminOnly() {},
        validate() {},
        validateService() {}
    };

    const result = createServiceRoutes({
        serviceController: controller,
        ...middleware,
        createRouter: () => router
    });

    return { router, controller, middleware, result };
}

test("rejects a missing service controller", () => {
    assert.throws(() => createServiceRoutes(), /controller is required/);
});

test("rejects missing middleware", () => {
    const { controller, middleware } = createFixture();

    assert.throws(
        () => createServiceRoutes({
            serviceController: controller,
            ...middleware,
            validateService: undefined
        }),
        /Missing service route middleware: validateService/
    );
});

test("registers the three existing service routes", () => {
    const { router, result } = createFixture();

    assert.equal(result, router);
    assert.deepEqual(
        router.stack.map(({ method, path }) => ({ method, path })),
        [
            { method: "get", path: "/" },
            { method: "get", path: "/:id" },
            { method: "post", path: "/" }
        ]
    );
});

test("preserves public route controller handlers", () => {
    const { router, controller } = createFixture();

    assert.equal(router.stack[0].handlers[0], controller.getAllServices);
    assert.equal(router.stack[1].handlers[0], controller.getService);
});

test("preserves protected route middleware order", () => {
    const { router, controller, middleware } = createFixture();

    assert.deepEqual(router.stack[2].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validate,
        middleware.validateService,
        controller.createService
    ]);
});
