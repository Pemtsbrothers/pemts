const app = require("./app");
const config = require("./config/config");

require("./config/database");
require("./config/initDatabase");
app.listen(config.port, () => {
    console.log("=================================");
    console.log(`${config.appName}`);
    console.log(`Version ${config.version} ${config.stage}`);
    console.log(`Environment: ${config.environment}`);
    console.log(`Server running on port ${config.port}`);
    console.log("=================================");
});
