require("dotenv").config();

const config = require("./config/config");
const { startServer } = require("./startServer");

async function main() {
    const runtime = await startServer({ config });

    console.log("========================================");
    console.log(`🚀 ${config.appName}`);
    console.log(`📦 Version: ${config.version}`);
    console.log(`🛰️ Stage: ${config.stage}`);
    console.log(`🌍 Environment: ${config.environment}`);
    console.log(`🔗 URL: http://localhost:${config.port}`);
    console.log(`📚 Swagger: http://localhost:${config.port}/api-docs`);
    console.log("========================================");

    let shuttingDown = false;

    async function shutdown(signal) {
        if (shuttingDown) {
            return;
        }

        shuttingDown = true;
        console.log(`\n${signal} received. Shutting down PEMTS Platform...`);

        try {
            await runtime.close();
            console.log("PEMTS Platform shut down successfully.");
            process.exitCode = 0;
        } catch (error) {
            console.error("Error during server shutdown:", error);
            process.exitCode = 1;
        }
    }

    process.once("SIGINT", () => {
        void shutdown("SIGINT");
    });

    process.once("SIGTERM", () => {
        void shutdown("SIGTERM");
    });

    return runtime;
}

main().catch(error => {
    console.error("Failed to start PEMTS Platform:", error);
    process.exitCode = 1;
});
