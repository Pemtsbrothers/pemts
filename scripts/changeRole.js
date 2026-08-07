const sqlite3 = require("sqlite3").verbose();

const config = require("../src/config/config");

const db = new sqlite3.Database("./database/pemts.db");

// =====================================
// Get Arguments
// =====================================

const email = process.argv[2];
const role = process.argv[3];

if (!email || !role) {

    console.log("========================================");
    console.log("Usage:");
    console.log("node changeRole.js user@example.com admin");
    console.log("node changeRole.js user@example.com user");
    console.log("========================================");

    process.exit(1);

}

const validRoles = ["admin", "user"];

if (!validRoles.includes(role)) {

    console.log("========================================");
    console.log("❌ Invalid role.");
    console.log("Allowed roles: admin, user");
    console.log("========================================");

    process.exit(1);

}

// =====================================
// Update User Role
// =====================================

db.run(
    `
    UPDATE users
    SET role = ?
    WHERE email = ?
    `,
    [role, email],
    function (err) {

        if (err) {

            console.error("❌ Failed to update user role.");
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

            console.log("✅ User role updated successfully.");
            console.log(`Email: ${email}`);
            console.log(`New Role: ${role}`);
            console.log(`Rows updated: ${this.changes}`);

        }

        console.log("========================================");

        db.close();

    }
);