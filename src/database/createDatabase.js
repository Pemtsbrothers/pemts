const fs = require("node:fs");
const path = require("node:path");
const { createSqliteAdapter } = require("./sqliteAdapter");

const DEFAULT_DATABASE_PATH = path.resolve(
    __dirname,
    "../../database/pemts.db"
);

async function createDatabase(options = {}) {
    const {
        provider = "sqlite",
        databasePath = DEFAULT_DATABASE_PATH,
        sqlite3: suppliedDriver
    } = options;

    if (provider !== "sqlite") {
        throw new Error(`Unsupported database provider: ${provider}`);
    }

    const driver = suppliedDriver || require("sqlite3").verbose();

    if (!driver || typeof driver.Database !== "function") {
        throw new TypeError("A compatible SQLite driver is required.");
    }

    const resolvedPath = path.resolve(databasePath);

    fs.mkdirSync(path.dirname(resolvedPath), {
        recursive: true
    });

    const connection = await new Promise((resolve, reject) => {
        let db;

        try {
            db = new driver.Database(resolvedPath, error => {
                if (error) {
                    return reject(error);
                }

                resolve(db);
            });
        } catch (error) {
            reject(error);
        }
    });

    const database = createSqliteAdapter(connection);

    return {
        provider,
        database,
        close: () => database.close()
    };
}

module.exports = {
    createDatabase,
    DEFAULT_DATABASE_PATH
};
