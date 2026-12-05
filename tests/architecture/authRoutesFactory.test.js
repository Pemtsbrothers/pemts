const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createAuthRoutes
} = require("../../src/routes/authRoutesFactory");

function createRouter() {
    return {
        stack: [],
        post(path, ...handlers) {
            this.stack.push({ method: "POST", path, handlers });
            return this;
        }
    };
}

test("requires a complete authentication controller", () => {
    assert.throws(() => createAuthRoutes(), /controller is required/);

    assert.throws(
        () => createAuthRoutes({
            authController: { register() {} },
            createRouter
        }),
        /controller is required/
    );
});

test("requires a router factory", () => {
    assert.throws(
        () => createAuthRoutes({
            authController: {
                register() {},
                login() {}
            },
            createRouter: null
        }),
        /router factory is required/
    );
});

test("registers the existing authentication POST routes", () => {
    const register = () => {};
    const login = () => {};
    const router = createRouter();

    const result = createAuthRoutes({
        authController: { register, login },
        createRouter: () => router
    });

    assert.equal(result, router);
    assert.deepEqual(
        router.stack.map(route => ({
            method: route.method,
            path: route.path
        })),
        [
            { method: "POST", path: "/register" },
            { method: "POST", path: "/login" }
        ]
    );
});

test("uses the matching injected controller handlers", () => {
    const register = () => {};
    const login = () => {};
    const router = createRouter();

    createAuthRoutes({
        authController: { register, login },
        createRouter: () => router
    });

    assert.equal(router.stack[0].handlers[0], register);
    assert.equal(router.stack[1].handlers[0], login);
});
