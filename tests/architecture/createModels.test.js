const test = require("node:test");
const assert = require("node:assert/strict");

const { createModels } = require("../../src/models/createModels");

function createDatabasePort() {
    const calls = [];

    return {
        calls,

        query(sql, params = []) {
            calls.push({ operation: "query", sql, params });
            return Promise.resolve([]);
        },

        execute(sql, params = []) {
            calls.push({ operation: "execute", sql, params });
            return Promise.resolve({ changes: 0, lastInsertId: null });
        },

        transaction(callback) {
            return callback(this);
        },

        close() {
            return Promise.resolve();
        }
    };
}

test("creates all models from one shared database port", () => {
    const database = createDatabasePort();

    const models = createModels(database);

    assert.equal(typeof models.userModel.createUser, "function");
    assert.equal(typeof models.projectModel.getAllProjects, "function");
    assert.equal(typeof models.serviceModel.getAllServices, "function");
});

test("all composed models use the same database port", async () => {
    const database = createDatabasePort();

    const models = createModels(database);

    await models.projectModel.getAllProjects();
    await models.serviceModel.getAllServices();
    await models.userModel.getAllUsers();

    assert.equal(database.calls.length, 3);

    assert.match(database.calls[0].sql, /FROM projects/);
    assert.match(database.calls[1].sql, /FROM services/);
    assert.match(database.calls[2].sql, /FROM users/);
});

test("rejects an incomplete database port", () => {
    assert.throws(
        () => createModels({ query() {}, execute() {} }),
        /missing operations/
    );
});
