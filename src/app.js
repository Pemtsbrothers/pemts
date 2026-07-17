const express = require("express");
const path = require("path");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const apiRoutes = require("./routes/api");
const v1Routes = require("./routes");

const logger = require("./middleware/loggerMiddleware");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// ==========================================
// Middleware
// ==========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// Request Logger
// ==========================================

app.use(logger);

// ==========================================
// Static Website
// ==========================================

app.use(express.static(path.join(__dirname, "../public")));

// ==========================================
// Legacy API
// ==========================================

app.use("/api", apiRoutes);

// ==========================================
// API Version 1
// ==========================================

app.use("/api/v1", v1Routes);

// ==========================================
// Swagger API Documentation
// ==========================================

app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// ==========================================
// Root Route
// ==========================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});

// ==========================================
// 404 Handler
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

// ==========================================
// Global Error Handler
// ==========================================

app.use(errorHandler);

module.exports = app;
