const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createProjectRoutes
} = require("../../src/routes/projectRoutesFactory");

function createFixture() {
    const router = { stack: [] };

    for (const method of ["get", "post", "put", "delete"]) {
        router[method] = function (path, ...handlers) {
            this.stack.push({ method, path, handlers });
            return this;
        };
    }

    const controller = {
        getAllProjects() {},
        getProjectById() {},
        createProject() {},
        updateProject() {},
        deleteProject() {}
    };

    const middleware = {
        authenticate() {},
        adminOnly() {},
        validateProject() {},
        validate() {}
    };

    const result = createProjectRoutes({
        projectController: controller,
        ...middleware,
        createRouter: () => router
    });

    return { router, controller, middleware, result };
}

test("rejects a missing project controller", () => {
    assert.throws(() => createProjectRoutes(), /controller is required/);
});

test("rejects missing middleware", () => {
    const { controller, middleware } = createFixture();

    assert.throws(
        () => createProjectRoutes({
            projectController: controller,
            ...middleware,
            validate: undefined
        }),
        /Missing project route middleware: validate/
    );
});

test("registers all five existing project routes", () => {
    const { router, result } = createFixture();

    assert.equal(result, router);
    assert.deepEqual(
        router.stack.map(({ method, path }) => ({ method, path })),
        [
            { method: "get", path: "/" },
            { method: "get", path: "/:id" },
            { method: "post", path: "/" },
            { method: "put", path: "/:id" },
            { method: "delete", path: "/:id" }
        ]
    );
});

test("preserves public route controller handlers", () => {
    const { router, controller } = createFixture();

    assert.equal(router.stack[0].handlers[0], controller.getAllProjects);
    assert.equal(router.stack[1].handlers[0], controller.getProjectById);
});

test("preserves protected route middleware order", () => {
    const { router, controller, middleware } = createFixture();

    assert.deepEqual(router.stack[2].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validateProject,
        middleware.validate,
        controller.createProject
    ]);

    assert.deepEqual(router.stack[3].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        middleware.validateProject,
        middleware.validate,
        controller.updateProject
    ]);

    assert.deepEqual(router.stack[4].handlers, [
        middleware.authenticate,
        middleware.adminOnly,
        controller.deleteProject
    ]);
});
