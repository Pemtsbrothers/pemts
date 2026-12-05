const { createSqliteAdapter } = require("../database/sqliteAdapter");
const { createServiceModel } = require("./serviceModelFactory");

// Existing SQLite connection remains the local development source.
const sqliteConnection = require("../config/database");
const database = createSqliteAdapter(sqliteConnection);

module.exports = createServiceModel(database);
