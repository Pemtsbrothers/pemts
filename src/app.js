const express = require("express");
const path = require("path");

const app = express();

// ==============================
// Middleware
// ==============================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, "../public")));

// ==============================
// API Routes
// ==============================

// API Home
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to the PEMTS API",
        documentation: "/docs (Coming Soon)",
        version: "0.2.0",
        stage: "Horizon"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        project: "PEMTS",
        version: "0.2.0",
        stage: "Horizon",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Version Information
app.get("/api/version", (req, res) => {
    res.json({
        name: "PEMTS",
        version: "0.2.0",
        stage: "Horizon",
        motto: "Build with Purpose. Scale with Wisdom. Serve with Kindness."
    });
});

// Samuel AI
app.get("/api/samuel", (req, res) => {
    res.json({
        name: "Samuel AI",
        status: "Coming Soon",
        description: "Personal AI assistant for learning, mentoring, development and productivity.",
        project: "PEMTS"
    });
});

// Roadmap
app.get("/api/roadmap", (req, res) => {
    res.json({
        current: "Horizon",
        next: [
            "Responsive Website",
            "Samuel AI",
            "Developer Documentation",
            "Authentication",
            "Cloud Services",
            "Africa Expansion"
        ]
    });
});

// ==============================
// 404 Handler
// ==============================

app.use((req, res) => {
    res.status(404).json({
        error: "404 Not Found",
        message: "The requested resource does not exist."
    });
});

module.exports = app;
