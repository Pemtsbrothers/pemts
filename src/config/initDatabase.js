const db = require("./database");

console.log("🚀 Initializing database...");

// USERS TABLE
db.run(
`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
`,
(err) => {

    if (err) {
        console.error("❌ Users table error:");
        console.error(err);
    } else {
        console.log("✅ Users table ready.");
    }

}
);

// PROJECTS TABLE
db.run(
`
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    status TEXT,
    description TEXT
);
`,
(err) => {

    if (err) {
        console.error("❌ Projects table error:");
        console.error(err);
    } else {
        console.log("✅ Projects table ready.");
    }

}
);

// SERVICES TABLE
db.run(
`
CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    description TEXT
);
`,
(err) => {

    if (err) {
        console.error("❌ Services table error:");
        console.error(err);
    } else {
        console.log("✅ Services table ready.");
    }

}
);

console.log("🏁 Database initialization finished.");
