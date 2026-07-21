const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database/pemts.db");

const email = "atlas@example.com";

db.run(
    "UPDATE users SET role = 'admin' WHERE email = ?",
    [email],
    function (err) {

        if (err) {
            console.error("❌ Error:", err.message);
        } else {
            console.log("✅ User promoted to admin.");
            console.log("Rows updated:", this.changes);
        }

        db.close();

    }
);