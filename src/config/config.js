const packageJson = require("../../package.json");

// =====================================
// Application Configuration
// =====================================

module.exports = {
    appName: "PEMTS Platform",
    version: packageJson.version,
    stage: "Atlas",
    environment: process.env.NODE_ENV || "development",
    port: process.env.PORT || 3000
};