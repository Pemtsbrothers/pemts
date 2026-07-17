const packageJson = require("../../package.json");

module.exports = {
    app: {
        name: "PEMTS Platform",

        // Automatically read from package.json
        version: packageJson.version,

        // Release Codename
        codename: "Atlas",

        // Development | Testing | Staging | Production
        stage: "Development"
    },

    server: {
        environment: process.env.NODE_ENV || "development",
        port: process.env.PORT || 3000
    }
};
