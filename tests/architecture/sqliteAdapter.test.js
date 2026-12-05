const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createSqliteAdapter
} = require("../../src/database/sqliteAdapter");

function createFakeDatabase() {
    const calls = [];
    let nextId = 41;

    return {
        calls,

        all(sql, params, callback) {
            calls.push({ method: "all", sql, params });
            callback(null, [{ id: 1, name: "PEMTS" }]);
        },

        run(sql, params, callback) {
            if (typeof params === "function") {
                callback = params;
                params = [];
            }

            calls.push({ method: "run", sql, params });

            const context = {
                changes: 1,
                lastID: nextId++
            };

            callback.call(context, null);
        },

        close(callback) {
            calls.push({ method: "close" });
            callback(null);
        }
    };
}

test("SQLite adapter satisfies the database port", () => {
    const adapter = createSqliteAdapter(createFakeDatabase());

    for (const method of ["query", "execute", "transaction", "close"]) {
        assert.equal(typeof adapter[method], "function");
    }
});

test("query returns rows and passes parameters", async () => {
    const db = createFakeDatabase();
    const adapter = createSqliteAdapter(db);

    const rows = await adapter.query(
        "SELECT * FROM projects WHERE id = ?",
        [1]
    );

    assert.deepEqual(rows, [{ id: 1, name: "PEMTS" }]);
    assert.deepEqual(db.calls[0].params, [1]);
});

test("execute normalizes changes and insert ID", async () => {
    const adapter = createSqliteAdapter(createFakeDatabase());

    const result = await adapter.execute(
        "INSERT INTO projects (name) VALUES (?)",
        ["PEMTS"]
    );

    assert.deepEqual(result, {
        changes: 1,
        lastInsertId: 41
    });
});

test("transaction commits after successful callback", async () => {
    const db = createFakeDatabase();
    const adapter = createSqliteAdapter(db);

    const result = await adapter.transaction(async tx => {
        await tx.execute("INSERT INTO projects (name) VALUES (?)", ["PEMTS"]);
        return "committed";
    });

    assert.equal(result, "committed");
    assert.equal(db.calls[0].sql, "BEGIN IMMEDIATE");
    assert.equal(db.calls.at(-1).sql, "COMMIT");
});

test("transaction rolls back when callback fails", async () => {
    const db = createFakeDatabase();
    const adapter = createSqliteAdapter(db);

    await assert.rejects(
        adapter.transaction(async tx => {
            await tx.execute("INSERT INTO projects (name) VALUES (?)", ["PEMTS"]);
            throw new Error("Simulated failure");
        }),
        /Simulated failure/
    );

    assert.equal(db.calls[0].sql, "BEGIN IMMEDIATE");
    assert.equal(db.calls.at(-1).sql, "ROLLBACK");
});

test("operations are serialized on the SQLite connection", async () => {
    const db = createFakeDatabase();
    const adapter = createSqliteAdapter(db);

    await Promise.all([
        adapter.query("SELECT 1"),
        adapter.execute("UPDATE projects SET name = ?", ["PEMTS"])
    ]);

    assert.equal(db.calls.length, 2);
});

test("rejects an incompatible SQLite connection", () => {
    assert.throws(
        () => createSqliteAdapter({}),
        /compatible SQLite database connection/
    );
});

test("rejects new operations once connection shutdown begins", async () => {
    let finishClose;

    const db = createFakeDatabase();
    db.close = callback => {
        finishClose = callback;
    };

    const adapter = createSqliteAdapter(db);
    const closing = adapter.close();

    await assert.rejects(
        adapter.query("SELECT 1"),
        /closed or closing/
    );

    finishClose(null);
    await closing;
});

test("repeated close calls share the same shutdown operation", async () => {
    const db = createFakeDatabase();
    const adapter = createSqliteAdapter(db);

    await Promise.all([
        adapter.close(),
        adapter.close()
    ]);

    assert.equal(
        db.calls.filter(call => call.method === "close").length,
        1
    );
});

test("waits for pending database operations before closing", async () => {
    let finishQuery;
    let finishClose;

    const db = createFakeDatabase();

    db.all = (sql, params, callback) => {
        db.calls.push({ method: "all", sql, params });
        finishQuery = callback;
    };

    db.close = callback => {
        db.calls.push({ method: "close" });
        finishClose = callback;
    };

    const adapter = createSqliteAdapter(db);

    const queryPromise = adapter.query("SELECT 1");

    // Allow the queued query to begin.
    await new Promise(resolve => setImmediate(resolve));

    const closingPromise = adapter.close();

    await new Promise(resolve => setImmediate(resolve));

    assert.equal(
        db.calls.some(call => call.method === "close"),
        false,
        "Database must not close while a query is pending."
    );

    finishQuery(null, [{ id: 1 }]);

    assert.deepEqual(await queryPromise, [{ id: 1 }]);

    await new Promise(resolve => setImmediate(resolve));

    assert.equal(
        db.calls.filter(call => call.method === "close").length,
        1
    );

    finishClose(null);

    await closingPromise;
});

test("allows retry after SQLite close failure", async () => {
    const closeFailure = new Error("SQLite close failed");
    const db = createFakeDatabase();
    let closeAttempts = 0;

    db.close = callback => {
        closeAttempts += 1;

        if (closeAttempts === 1) {
            callback(closeFailure);
            return;
        }

        callback(null);
    };

    const adapter = createSqliteAdapter(db);

    await assert.rejects(
        adapter.close(),
        error => error === closeFailure
    );

    await adapter.close();

    assert.equal(closeAttempts, 2);

    await adapter.close();

    assert.equal(
        closeAttempts,
        2,
        "A successfully closed connection must not close again."
    );
});

test("rejects operations after connection has closed", async () => {
    const adapter = createSqliteAdapter(createFakeDatabase());

    await adapter.close();

    await assert.rejects(
        adapter.execute("SELECT 1"),
        /closed or closing/
    );
});
