const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

// =====================================
// Database Configuration
// =====================================

const databaseDirectory = path.join(
    __dirname,
    "../../database"
);

// Create database directory if it doesn't exist
if (!fs.existsSync(databaseDirectory)) {

    fs.mkdirSync(databaseDirectory, {
        recursive: true
    });

    console.log("📁 Database directory created.");

}

const databasePath = path.join(
    databaseDirectory,
    "pemts.db"
);

console.log("📂 Database Path:", databasePath);

const db = new sqlite3.Database(
    databasePath,
    (err) => {

        if (err) {

            console.error("❌ Database connection failed.");
            console.error(err);

            process.exit(1);

        }

        console.log(
            "✅ Connected to PEMTS SQLite database."
        );

    }
);

module.exports = db;