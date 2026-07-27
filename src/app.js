const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");

const express = require("express");
const path = require("path");

const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const apiRoutes = require("./routes/api");
const v1Routes = require("./routes");

const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// ==========================================
// Security Middleware
// ==========================================

// Secure HTTP headers
app.use(helmet());

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Rate Limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100,               // Maximum requests per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use(limiter);

// Parse JSON
app.use(express.json());

// Parse URL Encoded Forms
app.use(express.urlencoded({
    extended: true
}));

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
// Swagger Documentation
// ==========================================

app.use(
    "/api-docs",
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
