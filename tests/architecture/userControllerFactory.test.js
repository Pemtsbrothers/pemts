const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createUserController
} = require("../../src/controllers/userControllerFactory");

function createFixture() {
    const calls = [];
    const responses = [];

    const userService = {
        getUser: async (...args) => {
            calls.push(["getUser", ...args]);
            return { id: args[0], fullName: "Test User" };
        },
        updateUserProfile: async (...args) => {
            calls.push(["updateUserProfile", ...args]);
            return { id: args[0], fullName: "Updated Profile" };
        },
        getUsers: async (...args) => {
            calls.push(["getUsers", ...args]);
            return [{ id: 1, fullName: "Test User" }];
        },
        updateUser: async (...args) => {
            calls.push(["updateUser", ...args]);
            return { id: args[0], fullName: "Admin Updated User" };
        },
        deleteUser: async (...args) => {
            calls.push(["deleteUser", ...args]);
        }
    };

    const controller = createUserController({
        userService,
        asyncHandler: handler => handler,
        successResponse: (...args) => {
            responses.push(args);
            return "response-result";
        }
    });

    return { controller, calls, responses };
}

function createResponse() {
    return {};
}

test("requires all controller dependencies", () => {
    assert.throws(() => createUserController(), /required/);

    assert.throws(
        () => createUserController({
            userService: {},
            asyncHandler: handler => handler
        }),
        /required/
    );

    assert.throws(
        () => createUserController({
            userService: {},
            asyncHandler: handler => handler,
            successResponse: null
        }),
        /required/
    );
});

test("retrieves the authenticated user's profile", async () => {
    const { controller, calls, responses } = createFixture();
    const res = createResponse();

    const result = await controller.profile(
        { user: { id: 12 } },
        res
    );

    assert.deepEqual(calls[0], ["getUser", 12]);
    assert.equal(responses[0][1].id, 12);
    assert.equal(responses[0][2], "Profile retrieved successfully.");
    assert.equal(responses[0][0], res);
    assert.equal(result, "response-result");
});

test("updates the authenticated user's profile", async () => {
    const { controller, calls, responses } = createFixture();
    const body = { fullName: "Updated Profile" };
    const res = createResponse();

    await controller.updateProfile(
        { user: { id: 12 }, body },
        res
    );

    assert.deepEqual(calls[0], ["updateUserProfile", 12, body]);
    assert.equal(responses[0][2], "Profile updated successfully.");
});

test("retrieves all users", async () => {
    const { controller, calls, responses } = createFixture();
    const res = createResponse();

    await controller.getUsers({}, res);

    assert.deepEqual(calls[0], ["getUsers"]);
    assert.equal(responses[0][2], "Users retrieved successfully.");
});

test("retrieves a user by route ID", async () => {
    const { controller, calls, responses } = createFixture();
    const res = createResponse();

    await controller.getUser({ params: { id: "8" } }, res);

    assert.deepEqual(calls[0], ["getUser", "8"]);
    assert.equal(responses[0][2], "User retrieved successfully.");
});

test("updates a user by route ID", async () => {
    const { controller, calls, responses } = createFixture();
    const body = { fullName: "Admin Updated User" };
    const res = createResponse();

    await controller.updateUser(
        { params: { id: "8" }, body },
        res
    );

    assert.deepEqual(calls[0], ["updateUser", "8", body]);
    assert.equal(responses[0][2], "User updated successfully.");
});

test("deletes a user and returns a null response payload", async () => {
    const { controller, calls, responses } = createFixture();
    const res = createResponse();

    await controller.deleteUser({ params: { id: "8" } }, res);

    assert.deepEqual(calls[0], ["deleteUser", "8"]);
    assert.equal(responses[0][1], null);
    assert.equal(responses[0][2], "User deleted successfully.");
});
