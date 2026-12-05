const { assertDatabasePort } = require("./databasePort");

function createSqliteAdapter(db) {
    if (!db || typeof db.all !== "function" ||
        typeof db.run !== "function" ||
        typeof db.close !== "function") {
        throw new TypeError("A compatible SQLite database connection is required.");
    }

    let queue = Promise.resolve();
    let closed = false;
    let closingPromise = null;

    function schedule(operation) {
        if (closed || closingPromise) {
            return Promise.reject(
                new Error("Database connection is closed or closing.")
            );
        }

        const result = queue.then(operation);
        queue = result.catch(() => {});
        return result;
    }

    function queryRaw(sql, params = []) {
        return new Promise((resolve, reject) => {
            db.all(sql, params, (error, rows) => {
                if (error) return reject(error);
                resolve(rows);
            });
        });
    }

    function executeRaw(sql, params = []) {
        return new Promise((resolve, reject) => {
            db.run(sql, params, function (error) {
                if (error) return reject(error);

                resolve({
                    changes: this.changes ?? 0,
                    lastInsertId: this.lastID ?? null
                });
            });
        });
    }

    const adapter = {
        query(sql, params = []) {
            return schedule(() => queryRaw(sql, params));
        },

        execute(sql, params = []) {
            return schedule(() => executeRaw(sql, params));
        },

        transaction(callback) {
            if (typeof callback !== "function") {
                return Promise.reject(
                    new TypeError("Transaction callback must be a function.")
                );
            }

            return schedule(async () => {
                await executeRaw("BEGIN IMMEDIATE");

                const transactionPort = {
                    query: queryRaw,
                    execute: executeRaw
                };

                try {
                    const result = await callback(transactionPort);
                    await executeRaw("COMMIT");
                    return result;
                } catch (error) {
                    try {
                        await executeRaw("ROLLBACK");
                    } catch (rollbackError) {
                        if (error && typeof error === "object") {
                            error.rollbackError = rollbackError;
                        }
                    }

                    throw error;
                }
            });
        },

        close() {
            if (closed) return Promise.resolve();
            if (closingPromise) return closingPromise;

            const result = queue.then(() => new Promise((resolve, reject) => {
                db.close(error => {
                    if (error) return reject(error);

                    closed = true;
                    resolve();
                });
            }));

            closingPromise = result.catch(error => {
                closingPromise = null;
                throw error;
            });

            queue = closingPromise.catch(() => {});

            return closingPromise;
        }
    };

    return assertDatabasePort(adapter);
}

module.exports = { createSqliteAdapter };
