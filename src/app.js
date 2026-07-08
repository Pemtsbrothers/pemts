const express = require("express");
const path = require("path");

const apiRoutes = require("./routes/api");

const app = express();

// ==============================
// Middleware
// ==============================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==============================
// Static Website
// ==============================

app.use(express.static(path.join(__dirname, "../public")));

// ==============================
// API Routes
// ==============================

app.use("/api", apiRoutes);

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
