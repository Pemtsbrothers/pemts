const test = require("node:test");
const assert = require("node:assert/strict");
const { createUserModel } = require("../../src/models/userModelFactory");

function makeDatabase() {
    const calls = [];
    let rows = [];
    let changes = 1;

    return {
        calls,
        setRows(value) { rows = value; },
        setChanges(value) { changes = value; },

        async query(sql, params = []) {
            calls.push({ type: "query", sql, params });
            return rows;
        },

        async execute(sql, params = []) {
            calls.push({ type: "execute", sql, params });
            return { changes, lastInsertId: null };
        },

        async transaction(callback) {
            return callback(this);
        },

        async close() {}
    };
}

test("rejects an incomplete database port", () => {
    assert.throws(() => createUserModel({}), /database port/i);
});

test("creates a user and returns the established result shape", async () => {
    const db = makeDatabase();
    db.setRows([{ id: 12 }]);
    const model = createUserModel(db);

    const result = await model.createUser(
        "Peter Talabi", "peter@example.com", "hashed-password"
    );

    assert.deepEqual(result, {
        id: 12,
        fullName: "Peter Talabi",
        email: "peter@example.com",
        role: "user"
    });
    assert.deepEqual(db.calls[0].params, [
        "Peter Talabi", "peter@example.com", "hashed-password", "user"
    ]);
});

test("rejects user creation when no ID is returned", async () => {
    const db = makeDatabase();
    db.setRows([]);
    const model = createUserModel(db);

    await assert.rejects(
        model.createUser("Peter", "peter@example.com", "hash"),
        /did not return an ID/
    );
});

test("finds a user by email, preserving the password field", async () => {
    const db = makeDatabase();
    const user = { id: 1, email: "peter@example.com", password: "hash" };
    db.setRows([user]);
    const model = createUserModel(db);

    assert.deepEqual(await model.findUserByEmail("peter@example.com"), user);
    assert.deepEqual(db.calls[0].params, ["peter@example.com"]);
});

test("returns undefined when email is not found", async () => {
    const model = createUserModel(makeDatabase());
    assert.equal(await model.findUserByEmail("missing@example.com"), undefined);
});

test("finds a user by ID using profile fields without password", async () => {
    const db = makeDatabase();
    const user = { id: 4, fullName: "Peter", username: "peter" };
    db.setRows([user]);
    const model = createUserModel(db);

    assert.deepEqual(await model.findUserById(4), user);
    assert.deepEqual(db.calls[0].params, [4]);
    assert.match(db.calls[0].sql, /displayName/);
    assert.doesNotMatch(db.calls[0].sql, /password/);
});

test("counts users as a number, including PostgreSQL string counts", async () => {
    const db = makeDatabase();
    db.setRows([{ total: "4" }]);
    const model = createUserModel(db);

    assert.equal(await model.countUsers(), 4);
});

test("gets all users ordered by descending ID", async () => {
    const db = makeDatabase();
    const users = [{ id: 3 }, { id: 2 }];
    db.setRows(users);
    const model = createUserModel(db);

    assert.deepEqual(await model.getAllUsers(), users);
    assert.match(db.calls[0].sql, /ORDER BY id DESC/);
    assert.doesNotMatch(db.calls[0].sql, /password/);
});

test("updates account details and returns affected row count", async () => {
    const db = makeDatabase();
    db.setChanges(1);
    const model = createUserModel(db);

    assert.equal(await model.updateUser(5, "Peter", "admin"), 1);
    assert.deepEqual(db.calls[0].params, ["Peter", "admin", 5]);
});

test("updates profile details and returns affected row count", async () => {
    const db = makeDatabase();
    const model = createUserModel(db);

    assert.equal(
        await model.updateUserProfile(5, "Pete", "pete", "avatar.png", "Bio"),
        1
    );
    assert.deepEqual(db.calls[0].params, [
        "Pete", "pete", "avatar.png", "Bio", 5
    ]);
});

test("deletes a user and returns affected row count", async () => {
    const db = makeDatabase();
    db.setChanges(1);
    const model = createUserModel(db);

    assert.equal(await model.deleteUser(5), 1);
    assert.deepEqual(db.calls[0].params, [5]);
});
