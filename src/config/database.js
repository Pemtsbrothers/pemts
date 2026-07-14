const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

// Database directory
const dbFolder = path.join(__dirname, "../../database");

// Create directory if it doesn't exist
if (!fs.existsSync(dbFolder)) {
    fs.mkdirSync(dbFolder, { recursive: true });
    console.log("📁 Database folder created.");
}

const dbPath = path.join(dbFolder, "pemts.db");

console.log("📂 Database path:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {

    if (err) {
        console.error("❌ Database connection failed.");
        console.error(err);
        process.exit(1);
    }

    console.log("✅ Connected to PEMTS SQLite database.");

});

module.exports = db;
