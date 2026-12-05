const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");

const { startServer } = require("../../src/startServer");

function setup(overrides = {}) {
    const events = [];
    const database = { execute: async () => ({}) };

    let databaseCloseCount = 0;
    let serverCloseCount = 0;

    const server = new EventEmitter();

    server.close = callback => {
        serverCloseCount += 1;
        callback();
    };

    const app = {
        listen(port, callback) {
            events.push(`listen:${port}`);
            callback();
            return server;
        }
    };

    const dependencies = {
        config: { port: 3456 },
        logger: { info: message => events.push(message) },

        createDatabase: async () => {
            events.push("database");
            return {
                database,
                close: async () => {
                    databaseCloseCount += 1;
                    events.push("database-close");
                }
            };
        },

        initializeDatabase: async receivedDatabase => {
            assert.equal(receivedDatabase, database);
            events.push("initialize");
        },

        createApplication: ({ database: receivedDatabase }) => {
            assert.equal(receivedDatabase, database);
            events.push("application");
            return { app };
        },

        ...overrides
    };

    return {
        dependencies,
        events,
        database,
        getDatabaseCloseCount: () => databaseCloseCount,
        getServerCloseCount: () => serverCloseCount
    };
}

test("starts only after database initialization", async () => {
    const { dependencies, events } = setup();

    await startServer(dependencies);

    assert.deepEqual(
        events.slice(0, 5).map(event =>
            event.startsWith("listen:") ? event : event
        ),
        [
            "database",
            "initialize",
            "application",
            "listen:3456",
            "PEMTS Platform listening on port 3456"
        ]
    );
});

test("returns the application and database composition", async () => {
    const { dependencies, database } = setup();

    const result = await startServer(dependencies);

    assert.ok(result.app);
    assert.ok(result.server);
    assert.equal(result.database, database);
    assert.equal(typeof result.close, "function");
});

test("closes the HTTP server and database", async () => {
    const context = setup();
    const result = await startServer(context.dependencies);

    await result.close();

    assert.equal(context.getServerCloseCount(), 1);
    assert.equal(context.getDatabaseCloseCount(), 1);
});

test("closes HTTP server before closing database", async () => {
    const events = [];
    const context = setup();

    context.dependencies.createDatabase = async () => ({
        database: context.database,
        close: async () => {
            events.push("database-close");
        }
    });

    context.dependencies.createApplication = ({ database }) => {
        assert.equal(database, context.database);

        const app = {
            listen(port, callback) {
                const server = new EventEmitter();

                server.close = callback => {
                    events.push("server-close");
                    callback();
                };

                callback();
                return server;
            }
        };

        return { app };
    };

    const runtime = await startServer(context.dependencies);

    await runtime.close();

    assert.deepEqual(events, [
        "server-close",
        "database-close"
    ]);
});

test("closes the database and preserves the server error when HTTP shutdown fails", async () => {
    const events = [];
    const serverFailure = new Error("HTTP server shutdown failed");
    const context = setup();

    context.dependencies.createDatabase = async () => ({
        database: context.database,
        close: async () => {
            events.push("database-close");
        }
    });

    context.dependencies.createApplication = ({ database }) => {
        assert.equal(database, context.database);

        const app = {
            listen(port, callback) {
                const server = new EventEmitter();

                server.close = callback => {
                    events.push("server-close");
                    callback(serverFailure);
                };

                callback();
                return server;
            }
        };

        return { app };
    };

    const runtime = await startServer(context.dependencies);

    const firstClose = runtime.close();
    const secondClose = runtime.close();

    const results = await Promise.allSettled([
        firstClose,
        secondClose
    ]);

    for (const result of results) {
        assert.equal(result.status, "rejected");
        assert.equal(result.reason, serverFailure);
    }

    assert.deepEqual(events, [
        "server-close",
        "database-close"
    ]);
});

test("reuses the same close operation when called repeatedly", async () => {
    const context = setup();
    const result = await startServer(context.dependencies);

    await Promise.all([
        result.close(),
        result.close()
    ]);

    assert.equal(context.getServerCloseCount(), 1);
    assert.equal(context.getDatabaseCloseCount(), 1);
});

test("closes the database when initialization fails", async () => {
    const failure = new Error("Initialization failed");
    const context = setup({
        initializeDatabase: async () => {
            throw failure;
        }
    });

    await assert.rejects(
        startServer(context.dependencies),
        error => error === failure
    );

    assert.equal(context.getDatabaseCloseCount(), 1);
    assert.equal(
        context.events.includes("application"),
        false
    );
});

test("closes the database when application construction fails", async () => {
    const failure = new Error("Application construction failed");
    const context = setup({
        createApplication: () => {
            throw failure;
        }
    });

    await assert.rejects(
        startServer(context.dependencies),
        error => error === failure
    );

    assert.equal(context.getDatabaseCloseCount(), 1);
});

test("closes the database when listening fails", async () => {
    const failure = new Error("Port unavailable");
    const context = setup({
        createApplication: () => ({
            app: {
                listen() {
                    const server = new EventEmitter();

                    queueMicrotask(() => {
                        server.emit("error", failure);
                    });

                    return server;
                }
            }
        })
    });

    await assert.rejects(
        startServer(context.dependencies),
        error => error === failure
    );

    assert.equal(context.getDatabaseCloseCount(), 1);
});
