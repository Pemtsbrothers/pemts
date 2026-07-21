const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const dashboardController = require("../controllers/dashboardController");

// Dashboard
router.get(
    "/",
    authenticate,
    adminOnly,
    dashboardController.getDashboard
);

module.exports = router;