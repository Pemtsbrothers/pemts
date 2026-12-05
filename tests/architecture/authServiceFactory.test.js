const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createAuthService
} = require("../../src/services/authServiceFactory");

function createDependencies(overrides = {}) {
    const calls = {
        hash: [],
        compare: [],
        createUser: [],
        tokens: []
    };

    const user = {
        id: 7,
        fullName: "Peter Talabi",
        email: "peter@example.com",
        role: "user",
        password: "hashed-password"
    };

    const dependencies = {
        userModel: {
            findUserByEmail: async () => undefined,
            createUser: async (fullName, email, password) => {
                calls.createUser.push({ fullName, email, password });
                return user;
            }
        },
        bcrypt: {
            hash: async (password, rounds) => {
                calls.hash.push({ password, rounds });
                return "hashed-password";
            },
            compare: async (password, hash) => {
                calls.compare.push({ password, hash });
                return true;
            }
        },
        generateToken: payload => {
            calls.tokens.push(payload);
            return "test-jwt-token";
        },
        validateRegistration: () => ({
            valid: true,
            message: null
        }),
        ...overrides
    };

    return { dependencies, calls, user };
}

test("rejects missing dependencies", () => {
    assert.throws(
        () => createAuthService(),
        TypeError
    );
});

test("rejects invalid registration data", async () => {
    const { dependencies, calls } = createDependencies({
        validateRegistration: () => ({
            valid: false,
            message: "Password is required."
        })
    });

    const service = createAuthService(dependencies);

    await assert.rejects(
        service.registerUser({}),
        { message: "Password is required." }
    );

    assert.equal(calls.hash.length, 0);
});

test("rejects duplicate email with status code 409", async () => {
    const { dependencies } = createDependencies({
        userModel: {
            findUserByEmail: async () => ({ id: 1 })
        }
    });

    const service = createAuthService(dependencies);

    await assert.rejects(
        service.registerUser({
            fullName: "Peter",
            email: "peter@example.com",
            password: "secret123"
        }),
        error => {
            assert.equal(error.message, "Email already exists.");
            assert.equal(error.statusCode, 409);
            return true;
        }
    );
});

test("hashes registration passwords with ten rounds", async () => {
    const { dependencies, calls } = createDependencies();
    const service = createAuthService(dependencies);

    await service.registerUser({
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    });

    assert.deepEqual(calls.hash, [{
        password: "secret123",
        rounds: 10
    }]);
});

test("creates a user with the hashed password", async () => {
    const { dependencies, calls } = createDependencies();
    const service = createAuthService(dependencies);

    await service.registerUser({
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    });

    assert.deepEqual(calls.createUser, [{
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "hashed-password"
    }]);
});

test("returns the established registration response", async () => {
    const { dependencies } = createDependencies();
    const service = createAuthService(dependencies);

    const result = await service.registerUser({
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    });

    assert.deepEqual(result, {
        id: 7,
        fullName: "Peter Talabi",
        email: "peter@example.com",
        role: "user",
        token: "test-jwt-token"
    });
});

test("generates a token with the expected user payload", async () => {
    const { dependencies, calls } = createDependencies();
    const service = createAuthService(dependencies);

    await service.registerUser({
        fullName: "Peter Talabi",
        email: "peter@example.com",
        password: "secret123"
    });

    assert.deepEqual(calls.tokens[0], {
        id: 7,
        email: "peter@example.com",
        role: "user"
    });
});

test("rejects login when email or password is missing", async () => {
    const { dependencies } = createDependencies();
    const service = createAuthService(dependencies);

    await assert.rejects(
        service.loginUser({ email: "peter@example.com" }),
        { message: "Email and password are required." }
    );
});

test("rejects login for an unknown email", async () => {
    const { dependencies, calls } = createDependencies();
    const service = createAuthService(dependencies);

    await assert.rejects(
        service.loginUser({
            email: "unknown@example.com",
            password: "secret123"
        }),
        { message: "Invalid email or password." }
    );

    assert.equal(calls.compare.length, 0);
});

test("rejects login when the password does not match", async () => {
    const { dependencies } = createDependencies({
        userModel: {
            findUserByEmail: async () => ({
                id: 7,
                password: "hashed-password"
            })
        },
        bcrypt: {
            hash: async () => "hashed-password",
            compare: async () => false
        }
    });

    const service = createAuthService(dependencies);

    await assert.rejects(
        service.loginUser({
            email: "peter@example.com",
            password: "wrong-password"
        }),
        { message: "Invalid email or password." }
    );
});

test("returns the established login response", async () => {
    const { dependencies } = createDependencies({
        userModel: {
            findUserByEmail: async () => ({
                id: 7,
                fullName: "Peter Talabi",
                email: "peter@example.com",
                role: "user",
                password: "hashed-password"
            })
        }
    });

    const service = createAuthService(dependencies);

    const result = await service.loginUser({
        email: "peter@example.com",
        password: "secret123"
    });

    assert.deepEqual(result, {
        id: 7,
        fullName: "Peter Talabi",
        email: "peter@example.com",
        role: "user",
        token: "test-jwt-token"
    });
});
