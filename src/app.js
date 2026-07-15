const express = require("express");
const path = require("path");

const apiRoutes = require("./routes/api");
const v1Routes = require("./routes");

const app = express();

// ==========================================
// Middleware
// ==========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

module.exports = app;
