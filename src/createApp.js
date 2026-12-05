const path = require("node:path");

function createApp(options = {}) {
    const express = options.express || require("express");
    const helmet = options.helmet || require("helmet");
    const cors = options.cors || require("cors");
    const rateLimit = options.rateLimit ||
        require("express-rate-limit");

    const swaggerUi = options.swaggerUi ||
        require("swagger-ui-express");
    const swaggerSpec = options.swaggerSpec ||
        require("./docs/swagger");

    const apiRoutes = options.apiRoutes ||
        require("./routes/api");
    const v1Routes = options.v1Routes ||
        require("./routes");

    const errorHandler = options.errorHandler ||
        require("./middleware/errorMiddleware");

    const config = options.config ||
        require("./config/config");

    const fs = options.fs || require("node:fs").promises;

    const publicDirectory = options.publicDirectory ||
        path.join(__dirname, "../public");

    const homepagePath = options.homepagePath ||
        path.join(publicDirectory, "index.html");

    const app = express();

    // Security middleware
    app.use(helmet());
    app.use(cors());

    app.use(
        rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 100,
            standardHeaders: true,
            legacyHeaders: false,
            message: {
                success: false,
                message: "Too many requests. Please try again later.",
                data: null,
                meta: {
                    timestamp: new Date().toISOString()
                }
            }
        })
    );

    // Request parsers
    app.use(express.json());

    app.use(
        express.urlencoded({
            extended: true
        })
    );

    // Static website
    app.use(
        express.static(publicDirectory, {
            index: false
        })
    );

    // Swagger documentation
    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerSpec)
    );

    // Legacy API
    app.use("/api", apiRoutes);

    // API v1
    app.use("/api/v1", v1Routes);

    // Homepage
    app.get("/", async (req, res, next) => {
        try {
            const homepage = await fs.readFile(
                homepagePath,
                "utf8"
            );

            res.type("html").send(
                homepage.replace(
                    /__PEMTS_ATLAS_VERSION__/g,
                    config.version
                )
            );
        } catch (error) {
            next(error);
        }
    });

    // 404 handler
    app.use((req, res) => {
        res.status(404).json({
            success: false,
            message: "Route not found.",
            data: null,
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    });

    // Global error handler
    app.use(errorHandler);

    return app;
}

module.exports = { createApp };
