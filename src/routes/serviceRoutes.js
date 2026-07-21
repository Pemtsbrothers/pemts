const express = require("express");

const router = express.Router();

const serviceController = require("../controllers/serviceController");

const authenticate = require("../middleware/authMiddleware");

const adminOnly = require("../middleware/adminMiddleware");

// =====================================
// Public Routes
// =====================================

// Get all services
router.get(
    "/",
    serviceController.getAllServices
);

// Get one service
router.get(
    "/:id",
    serviceController.getService
);

// =====================================
// Admin Routes
// =====================================

// Create service
router.post(
    "/",
    authenticate,
    adminOnly,
    serviceController.createService
);

module.exports = router;