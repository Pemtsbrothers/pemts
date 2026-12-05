const test = require("node:test");
const assert = require("node:assert/strict");

const {
    REQUIRED_OPERATIONS,
    assertDatabasePort
} = require("../../src/database/databasePort");

test("database port declares the required operations", () => {
    assert.deepEqual(REQUIRED_OPERATIONS, [
        "query",
        "execute",
        "transaction",
        "close"
    ]);
});

test("accepts an adapter implementing the complete contract", () => {
    const adapter = {
        query() {},
        execute() {},
        transaction() {},
        close() {}
    };

    assert.equal(assertDatabasePort(adapter), adapter);
});

test("rejects a missing adapter", () => {
    assert.throws(
        () => assertDatabasePort(null),
        /must be an object/
    );
});

test("reports missing adapter operations", () => {
    assert.throws(
        () => assertDatabasePort({
            query() {},
            execute() {}
        }),
        /transaction, close/
    );
});
