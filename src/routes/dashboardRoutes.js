const express = require("express");

const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// =====================================
// Dashboard Routes
// =====================================

// GET Dashboard Statistics
router.get(
    "/",
    authenticate,
    adminOnly,
    dashboardController.getDashboard
);

module.exports = router;
