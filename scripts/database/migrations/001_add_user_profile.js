const db = require("../../../src/config/database");

// =====================================
// Migration: Add User Profile
// =====================================

const name = "001_add_user_profile";

function columnExists(columnName) {

    return new Promise((resolve, reject) => {

        db.all(
            `PRAGMA table_info(users)`,
            [],
            (err, rows) => {

                if (err) {
                    return reject(err);
                }

                resolve(
                    rows.some(row => row.name === columnName)
                );

            }
        );

    });

}

// =====================================
// Apply Migration
// =====================================

async function up() {

    const columns = [
        ["displayName", "TEXT"],
        ["username", "TEXT"],
        ["avatar", "TEXT"],
        ["bio", "TEXT"]
    ];

    for (const [columnName, columnType] of columns) {

        const exists = await columnExists(columnName);

        if (exists) {

            console.log(
                `ℹ️ Column already exists: ${columnName}`
            );

            continue;

        }

        await new Promise((resolve, reject) => {

            db.run(
                `ALTER TABLE users ADD COLUMN ${columnName} ${columnType}`,
                (err) => {

                    if (err) {
                        return reject(err);
                    }

                    console.log(
                        `✅ Added column: ${columnName}`
                    );

                    resolve();

                }
            );

        });

    }

}

module.exports = {
    name,
    up
};
