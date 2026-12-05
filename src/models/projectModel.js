const { createSqliteAdapter } = require("../database/sqliteAdapter");
const { createProjectModel } = require("./projectModelFactory");

// Existing SQLite connection remains the local development source.
const sqliteConnection = require("../config/database");
const database = createSqliteAdapter(sqliteConnection);

module.exports = createProjectModel(database);
