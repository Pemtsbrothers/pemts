const express = require("express");

const config = require("../config/config");

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const projectRoutes = require("./projectRoutes");
const serviceRoutes = require("./serviceRoutes");
const dashboardRoutes = require("./dashboardRoutes");

const router = express.Router();

// =====================================
// API v1 Routes
// =====================================

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

router.use("/projects", projectRoutes);

router.use("/services", serviceRoutes);

router.use("/dashboard", dashboardRoutes);

// =====================================
// API Information
// =====================================

router.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "PEMTS Platform API",
        data: {
            version: config.version,
            status: "Running"
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = router;