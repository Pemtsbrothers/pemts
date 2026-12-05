const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createUserService
} = require("../../src/services/userServiceFactory");

function createModel(overrides = {}) {
    const users = [
        { id: 1, fullName: "Peter Talabi", email: "peter@example.com" }
    ];

    return {
        getAllUsers: async () => users,
        findUserById: async id => users.find(user => user.id === id),
        updateUser: async () => 1,
        updateUserProfile: async () => 1,
        deleteUser: async () => 1,
        ...overrides
    };
}

test("rejects a missing user model", () => {
    assert.throws(
        () => createUserService(),
        { message: "User model is required." }
    );
});

test("retrieves all users", async () => {
    const model = createModel();
    const service = createUserService(model);

    assert.deepEqual(await service.getUsers(), [
        { id: 1, fullName: "Peter Talabi", email: "peter@example.com" }
    ]);
});

test("retrieves a user by ID", async () => {
    const service = createUserService(createModel());

    assert.equal((await service.getUser(1)).id, 1);
});

test("throws when a user does not exist", async () => {
    const service = createUserService(createModel());

    await assert.rejects(
        service.getUser(99),
        { message: "User not found." }
    );
});

test("updates account details and returns the refreshed user", async () => {
    let updated = false;

    const model = createModel({
        updateUser: async () => {
            updated = true;
            return 1;
        },
        findUserById: async () => ({
            id: 1,
            fullName: updated ? "Updated Name" : "Peter Talabi"
        })
    });

    const service = createUserService(model);
    const result = await service.updateUser(1, { fullName: "Updated Name" });

    assert.equal(updated, true);
    assert.equal(result.fullName, "Updated Name");
});

test("updates profile details and returns the refreshed user", async () => {
    let updated = false;

    const model = createModel({
        updateUserProfile: async () => {
            updated = true;
            return 1;
        },
        findUserById: async () => ({
            id: 1,
            fullName: "Peter Talabi",
            bio: updated ? "Developer" : undefined
        })
    });

    const service = createUserService(model);
    const result = await service.updateUserProfile(1, { bio: "Developer" });

    assert.equal(updated, true);
    assert.equal(result.bio, "Developer");
});

test("rejects account updates for a missing user", async () => {
    const model = createModel({
        findUserById: async () => undefined
    });

    const service = createUserService(model);

    await assert.rejects(
        service.updateUser(99, { fullName: "Unknown" }),
        { message: "User not found." }
    );
});

test("rejects profile updates for a missing user", async () => {
    const model = createModel({
        findUserById: async () => undefined
    });

    const service = createUserService(model);

    await assert.rejects(
        service.updateUserProfile(99, { bio: "Unknown" }),
        { message: "User not found." }
    );
});

test("rejects deletion of a missing user", async () => {
    const model = createModel({
        findUserById: async () => undefined
    });

    const service = createUserService(model);

    await assert.rejects(
        service.deleteUser(99),
        { message: "User not found." }
    );
});

test("deletes an existing user", async () => {
    let deletedId;

    const model = createModel({
        deleteUser: async id => {
            deletedId = id;
            return 1;
        }
    });

    const service = createUserService(model);

    assert.equal(await service.deleteUser(1), 1);
    assert.equal(deletedId, 1);
});
