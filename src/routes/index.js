const express = require("express");

const router = express.Router();

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const projectRoutes = require("./projectRoutes");
const serviceRoutes = require("./serviceRoutes");

// ========================================
// API v1 Routes
// ========================================

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

router.use("/projects", projectRoutes);

router.use("/services", serviceRoutes);

// ========================================
// Health Check
// ========================================

router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "PEMTS Platform API v1",
        version: "0.4.0",
        status: "Running"
    });
});

module.exports = router;
