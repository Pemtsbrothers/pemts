const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createAuthController
} = require("../../src/controllers/authControllerFactory");

function createHarness() {
    const calls = {
        register: [],
        login: []
    };

    const user = {
        id: 7,
        fullName: "Peter Talabi",
        email: "peter@example.com",
        role: "user",
        token: "test-token"
    };

    const authService = {
        registerUser: async data => {
            calls.register.push(data);
            return user;
        },
        loginUser: async data => {
            calls.login.push(data);
            return user;
        }
    };

    const asyncHandler = handler => handler;

    const response = {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };

    return {
        controller: createAuthController({ authService, asyncHandler }),
        calls,
        response,
        user
    };
}

test("rejects missing controller dependencies", () => {
    assert.throws(
        () => createAuthController(),
        TypeError
    );
});

test("rejects a missing authentication service", () => {
    assert.throws(
        () => createAuthController({ asyncHandler: handler => handler }),
        TypeError
    );
});

test("rejects a missing async handler", () => {
    assert.throws(
        () => createAuthController({ authService: {} }),
        TypeError
    );
});

test("register delegates request body and returns HTTP 201", async () => {
    const { controller, calls, response, user } = createHarness();
    const body = {
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    };

    await controller.register({ body }, response);

    assert.deepEqual(calls.register, [body]);
    assert.equal(response.statusCode, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "User registered successfully.");
    assert.deepEqual(response.body.data, user);
    assert.equal(
        Number.isNaN(Date.parse(response.body.meta.timestamp)),
        false
    );
});

test("login delegates request body and returns HTTP 200", async () => {
    const { controller, calls, response, user } = createHarness();
    const body = {
        email: "peter@example.com",
        password: "secret123"
    };

    await controller.login({ body }, response);

    assert.deepEqual(calls.login, [body]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Login successful.");
    assert.deepEqual(response.body.data, user);
    assert.equal(
        Number.isNaN(Date.parse(response.body.meta.timestamp)),
        false
    );
});
