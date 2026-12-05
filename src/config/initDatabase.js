const TABLE_DEFINITIONS = [
    {
        name: "users",
        sql: `
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                fullName TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'user',
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `
    },
    {
        name: "projects",
        sql: `
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT,
                status TEXT,
                description TEXT
            );
        `
    },
    {
        name: "services",
        sql: `
            CREATE TABLE IF NOT EXISTS services (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT,
                description TEXT
            );
        `
    }
];

async function initializeDatabase(database, logger = console) {
    if (!database || typeof database.execute !== "function") {
        throw new TypeError(
            "A database adapter with an execute operation is required."
        );
    }

    logger.info("🚀 Initializing database...");

    for (const table of TABLE_DEFINITIONS) {
        await database.execute(table.sql);
        logger.info(`✅ ${table.name} table ready.`);
    }

    logger.info("🏁 Database initialization completed.");
}

module.exports = {
    initializeDatabase,
    TABLE_DEFINITIONS
};
