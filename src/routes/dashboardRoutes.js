const express = require("express");

const router = express.Router();

const dashboardController = require("../controllers/dashboardController");

const authenticate = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Dashboard statistics and system overview
 */

// =====================================
// Protected Routes
// =====================================

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Get dashboard statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/",
    authenticate,
    dashboardController.getDashboard
);

module.exports = router;