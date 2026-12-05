const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createUserRoutes
} = require("../../src/routes/userRoutesFactory");

function createFixture() {
    const router = { stack: [] };

    for (const method of ["get", "patch", "put", "delete"]) {
        router[method] = function (path, ...handlers) {
            this.stack.push({ method, path, handlers });
            return this;
        };
    }

    const controller = {
        profile() {},
        updateProfile() {},
        getUsers() {},
        getUser() {},
        updateUser() {},
        deleteUser() {}
    };

    const middleware = {
        authenticate() {},
        adminOnly() {},
        validateUserUpdate() {},
        validateUserProfileUpdate() {}
    };

    const result = createUserRoutes({
        userController: controller,
        ...middleware,
        createRouter: () => router
    });

    return { router, controller, middleware, result };
}

test("rejects a missing user controller", () => {
    assert.throws(() => createUserRoutes(), /controller is required/);
});

test("rejects incomplete user controllers", () => {
    assert.throws(
        () => createUserRoutes({
            userController: {},
            authenticate() {},
            adminOnly() {},
            validateUserUpdate() {},
            validateUserProfileUpdate() {},
            createRouter: () => ({})
        }),
        /controller is required/
    );
});

test("rejects missing middleware", () => {
    const { controller, middleware } = createFixture();

    assert.throws(
        () => createUserRoutes({
            userController: controller,
            ...middleware,
            validateUserUpdate: undefined
        }),
        /Missing user route middleware: validateUserUpdate/
    );
});

test("registers all seven existing user routes", () => {
    const { router, result } = createFixture();

    assert.equal(result, router);
    assert.deepEqual(
        router.stack.map(({ method, path }) => ({ method, path })),
        [
            { method: "get", path: "/me" },
            { method: "patch", path: "/me" },
            { method: "get", path: "/" },
            { method: "get", path: "/:id" },
            { method: "put", path: "/:id" },
            { method: "delete", path: "/:id" },
            { method: "get", path: "/admin" }
        ]
    );
});

test("preserves authenticated profile route middleware", () => {
    const { router, controller, middleware } = createFixture();

    assert.deepEqual(router.stack[0].handlers, [
        middleware.authenticate,
        controller.profile
    ]);

    assert.deepEqual(router.stack[1].handlers, [
        middleware.authenticate,
        middleware.validateUserProfileUpdate,
        controller.updateProfile
    ]);
});

test("preserves admin route middleware order", () => {
    const { router, controller, middleware } = createFixture();

    assert.deepEqual(router.stack[2].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        controller.getUsers
    ]);

    assert.deepEqual(router.stack[3].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        controller.getUser
    ]);

    assert.deepEqual(router.stack[4].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validateUserUpdate,
        controller.updateUser
    ]);

    assert.deepEqual(router.stack[5].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        controller.deleteUser
    ]);
});

test("preserves the inline admin test route", () => {
    const { router, middleware } = createFixture();
    const adminRoute = router.stack[6];

    assert.deepEqual(adminRoute.handlers.slice(0, 2), [
        middleware.authenticate,
        middleware.adminOnly
    ]);

    assert.equal(typeof adminRoute.handlers[2], "function");
});
