const db = require("../../src/config/database");

// =====================================
// Migration Runner
// =====================================

function initializeMigrationTable() {

    return new Promise((resolve, reject) => {

        db.run(
            `
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                appliedAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
            `,
            (err) => {

                if (err) {
                    return reject(err);
                }

                resolve();

            }
        );

    });

}

// =====================================
// Check Migration
// =====================================

function hasMigration(name) {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT id
            FROM schema_migrations
            WHERE name = ?
            `,
            [name],
            (err, row) => {

                if (err) {
                    return reject(err);
                }

                resolve(Boolean(row));

            }
        );

    });

}

// =====================================
// Record Migration
// =====================================

function recordMigration(name) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            INSERT INTO schema_migrations (name)
            VALUES (?)
            `,
            [name],
            (err) => {

                if (err) {
                    return reject(err);
                }

                resolve();

            }
        );

    });

}

// =====================================
// Run Migrations
// =====================================

async function migrate() {

    try {

        console.log("========================================");
        console.log("🚀 PEMTS Database Migration");
        console.log("========================================");

        await initializeMigrationTable();

        const migration =
            require("./migrations/001_add_user_profile");

        const alreadyApplied =
            await hasMigration(migration.name);

        if (alreadyApplied) {

            console.log(
                `ℹ️ Migration already applied: ${migration.name}`
            );

            return;

        }

        console.log(
            `▶️ Applying: ${migration.name}`
        );

        await migration.up();

        await recordMigration(migration.name);

        console.log(
            `✅ Migration recorded: ${migration.name}`
        );

        console.log("========================================");
        console.log("✅ Database migration completed.");
        console.log("========================================");

    } catch (error) {

        console.error("========================================");
        console.error("❌ Database migration failed.");
        console.error(error.message);
        console.error("========================================");

        process.exitCode = 1;

    } finally {

        db.close();

    }

}

migrate();
