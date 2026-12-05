const { createSqliteAdapter } = require("../database/sqliteAdapter");
const { createUserModel } = require("./userModelFactory");

const sqliteConnection = require("../config/database");
const database = createSqliteAdapter(sqliteConnection);

module.exports = createUserModel(database);
