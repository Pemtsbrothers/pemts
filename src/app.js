const express = require("express");
const path = require("path");
const fs = require("fs").promises;
const config = require("./config/config");

const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");

const apiRoutes = require("./routes/api");
const v1Routes = require("./routes");

const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// =====================================
// Security Middleware
// =====================================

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

// =====================================
// Request Parsers
// =====================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

// =====================================
// Static Website
// =====================================

app.use(
    express.static(
        path.join(__dirname, "../public"),
        { index: false }
    )
);

// =====================================
// Swagger Documentation
// =====================================

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// =====================================
// Legacy API
// =====================================

app.use("/api", apiRoutes);

// =====================================
// API v1
// =====================================

app.use("/api/v1", v1Routes);

// =====================================
// Root
// =====================================

app.get("/", async (req, res, next) => {
    try {
        const homepagePath = path.join(__dirname, "../public/index.html");
        const homepage = await fs.readFile(homepagePath, "utf8");

        res.type("html").send(
            homepage.replace(/__PEMTS_ATLAS_VERSION__/g, config.version)
        );
    } catch (error) {
        next(error);
    }
});

// =====================================
// 404 Handler
// =====================================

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

// =====================================
// Global Error Handler
// =====================================

app.use(errorHandler);

module.exports = app;