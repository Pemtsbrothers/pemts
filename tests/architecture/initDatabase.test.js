const test = require("node:test");
const assert = require("node:assert/strict");

const {
    initializeDatabase,
    TABLE_DEFINITIONS
} = require("../../src/config/initDatabase");

function createLogger() {
    const messages = [];

    return {
        messages,
        info(message) {
            messages.push(message);
        }
    };
}

test("requires an injected database adapter", async () => {
    await assert.rejects(
        initializeDatabase(undefined, createLogger()),
        /database adapter/i
    );
});

test("requires the execute operation", async () => {
    await assert.rejects(
        initializeDatabase({}, createLogger()),
        /execute operation/i
    );
});

test("creates all three existing tables sequentially", async () => {
    const calls = [];
    const logger = createLogger();

    const database = {
        async execute(sql) {
            calls.push(sql);
        }
    };

    await initializeDatabase(database, logger);

    assert.equal(calls.length, 3);

    assert.match(calls[0], /CREATE TABLE IF NOT EXISTS users/);
    assert.match(calls[0], /fullName TEXT NOT NULL/);
    assert.match(calls[0], /createdAt DATETIME DEFAULT CURRENT_TIMESTAMP/);

    assert.match(calls[1], /CREATE TABLE IF NOT EXISTS projects/);
    assert.match(calls[2], /CREATE TABLE IF NOT EXISTS services/);

    assert.equal(
        logger.messages.at(-1),
        "🏁 Database initialization completed."
    );
});

test("waits for each table operation before continuing", async () => {
    const completed = [];
    let releaseFirst;

    const firstOperation = new Promise(resolve => {
        releaseFirst = resolve;
    });

    const database = {
        async execute(sql) {
            if (sql.includes("users")) {
                await firstOperation;
                completed.push("users");
                return;
            }

            if (sql.includes("projects")) {
                completed.push("projects");
                return;
            }

            completed.push("services");
        }
    };

    const initialization = initializeDatabase(
        database,
        createLogger()
    );

    await new Promise(resolve => setImmediate(resolve));

    assert.deepEqual(completed, []);

    releaseFirst();
    await initialization;

    assert.deepEqual(completed, [
        "users",
        "projects",
        "services"
    ]);
});

test("stops initialization and propagates database errors", async () => {
    const failure = new Error("Database unavailable");
    const calls = [];

    const database = {
        async execute(sql) {
            calls.push(sql);

            if (sql.includes("projects")) {
                throw failure;
            }
        }
    };

    const logger = createLogger();

    await assert.rejects(
        initializeDatabase(database, logger),
        error => error === failure
    );

    assert.equal(calls.length, 2);
    assert.equal(
        logger.messages.includes(
            "🏁 Database initialization completed."
        ),
        false
    );
});

test("preserves the existing table definitions", () => {
    assert.deepEqual(
        TABLE_DEFINITIONS.map(table => table.name),
        ["users", "projects", "services"]
    );
});
