require("dotenv").config();

const config = require("./config/config");

// =====================================
// Initialize Database
// =====================================

require("./config/database");
require("./config/initDatabase");

// =====================================
// Express Application
// =====================================

const app = require("./app");

// =====================================
// Start Server
// =====================================

app.listen(config.port, () => {

    console.log("========================================");
    console.log(`🚀 ${config.appName}`);
    console.log(`📦 Version: ${config.version}`);
    console.log(`🛰️ Stage: ${config.stage}`);
    console.log(`🌍 Environment: ${config.environment}`);
    console.log(`🔗 URL: http://localhost:${config.port}`);
    console.log(`📚 Swagger: http://localhost:${config.port}/api-docs`);
    console.log("========================================");

});