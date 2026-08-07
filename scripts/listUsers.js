const sqlite3 = require("sqlite3").verbose();

const config = require("../src/config/config");

const db = new sqlite3.Database("./database/pemts.db");

// =====================================
// List Users
// =====================================

db.all(
    `
    SELECT
        id,
        fullName,
        email,
        role,
        createdAt
    FROM users
    ORDER BY id ASC
    `,
    [],
    (err, rows) => {

        if (err) {

            console.error(err.message);

            db.close();

            return;

        }

        console.log("========================================");
        console.log(`🚀 ${config.appName}`);
        console.log("========================================");

        console.table(rows);

        console.log("========================================");

        db.close();

    }
);