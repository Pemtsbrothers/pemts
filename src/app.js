const express = require("express");
const path = require("path");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, "../public")));

// Home API
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to the PEMTS API",
        documentation: "/docs (Coming Soon)",
        version: "0.1.0"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        project: "PEMTS",
        version: "0.1.0",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Version Information
app.get("/api/version", (req, res) => {
    res.json({
        name: "PEMTS",
        version: "0.1.0",
        stage: "Foundation",
        motto: "Build with purpose. Scale with wisdom. Serve with kindness."
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: "404 Not Found",
        message: "The requested resource does not exist."
    });
});

module.exports = app;
