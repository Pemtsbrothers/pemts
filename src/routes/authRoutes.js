const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

// =====================================
// Authentication Routes
// =====================================

// Test Route
router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Authentication API v1"
    });
});

// Register
router.post("/register", authController.register);

// Login
router.post("/login", authController.login);

module.exports = router;
