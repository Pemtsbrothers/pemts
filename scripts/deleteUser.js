const sqlite3 = require("sqlite3").verbose();

const config = require("../src/config/config");

const db = new sqlite3.Database("./database/pemts.db");

// =====================================
// Get Email From Command Line
// =====================================

const email = process.argv[2];

if (!email) {

    console.log("========================================");
    console.log("Usage:");
    console.log("node deleteUser.js user@example.com");
    console.log("========================================");

    process.exit(1);

}

// =====================================
// Delete User
// =====================================

db.run(
    `
    DELETE FROM users
    WHERE email = ?
    `,
    [email],
    function (err) {

        if (err) {

            console.error("❌ Failed to delete user.");
            console.error(err.message);

            db.close();

            return;

        }

        console.log("========================================");
        console.log(`🚀 ${config.appName}`);
        console.log("========================================");

        if (this.changes === 0) {

            console.log("⚠️ User not found.");
            console.log(`Email: ${email}`);

        } else {

            console.log("✅ User deleted successfully.");
            console.log(`Email: ${email}`);
            console.log(`Rows deleted: ${this.changes}`);

        }

        console.log("========================================");

        db.close();

    }
);