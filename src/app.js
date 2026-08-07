const express = require("express");
const path = require("path");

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
        path.join(__dirname, "../public")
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

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "../public/index.html")
    );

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