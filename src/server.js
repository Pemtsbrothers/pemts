require("dotenv").config();

const app = require("./app");
const config = require("./config/config");

// =====================================
// Initialize Database
// =====================================

require("./config/database");
require("./config/initDatabase");

// =====================================
// Start Server
// =====================================

app.listen(config.server.port, () => {

    console.log("=================================");
    console.log(config.app.name);
    console.log(`Version : ${config.app.version}`);
    console.log(`Codename: ${config.app.codename}`);
    console.log(`Stage   : ${config.app.stage}`);
    console.log(`Environment: ${config.server.environment}`);
    console.log(`Server running on port ${config.server.port}`);
    console.log("=================================");

});
