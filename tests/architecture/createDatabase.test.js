const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
    createDatabase
} = require("../../src/database/createDatabase");

function createFakeDriver(options = {}) {
    const calls = [];

    class FakeDatabase {
        constructor(databasePath, callback) {
            calls.push({ databasePath });

            this.all = (sql, params, done) => done(null, []);
            this.run = (sql, params, done) => {
                if (typeof params === "function") done = params;
                done.call({ changes: 0, lastID: null }, null);
            };

            this.close = done => {
                calls.push({ method: "close" });
                done(null);
            };

            queueMicrotask(() => {
                if (options.connectionError) {
                    callback(options.connectionError);
                } else {
                    callback(null);
                }
            });
        }
    }

    return {
        driver: { Database: FakeDatabase },
        calls
    };
}

test("creates a SQLite database composition root", async () => {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "pemts-database-")
    );

    try {
        const databasePath = path.join(directory, "nested", "test.db");
        const fake = createFakeDriver();

        const result = await createDatabase({
            databasePath,
            sqlite3: fake.driver
        });

        assert.equal(result.provider, "sqlite");
        assert.equal(typeof result.database.query, "function");
        assert.equal(typeof result.database.execute, "function");
        assert.equal(typeof result.database.transaction, "function");
        assert.equal(typeof result.database.close, "function");
        assert.equal(fs.existsSync(path.dirname(databasePath)), true);

        await result.close();

        assert.equal(
            fake.calls.filter(call => call.method === "close").length,
            1
        );
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
});

test("creates independent database instances", async () => {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "pemts-database-")
    );

    try {
        const fake = createFakeDriver();

        const first = await createDatabase({
            databasePath: path.join(directory, "first.db"),
            sqlite3: fake.driver
        });

        const second = await createDatabase({
            databasePath: path.join(directory, "second.db"),
            sqlite3: fake.driver
        });

        assert.notEqual(first.database, second.database);

        await first.close();
        await second.close();
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
});

test("rejects unsupported database providers", async () => {
    await assert.rejects(
        createDatabase({ provider: "unknown" }),
        /Unsupported database provider/
    );
});

test("rejects SQLite connection failures", async () => {
    const fake = createFakeDriver({
        connectionError: new Error("Connection failed")
    });

    await assert.rejects(
        createDatabase({ sqlite3: fake.driver }),
        /Connection failed/
    );
});

test("rejects an incompatible SQLite driver", async () => {
    await assert.rejects(
        createDatabase({ sqlite3: {} }),
        /compatible SQLite driver/
    );
});
