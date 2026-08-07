const express = require("express");

const router = express.Router();

const serviceController = require("../controllers/serviceController");

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const validate = require("../middleware/validationMiddleware");

const validateService = require("../validators/serviceValidator");

/**
 * @swagger
 * tags:
 *   - name: Services
 *     description: Service management
 */

// =====================================
// Public Routes
// =====================================

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     responses:
 *       200:
 *         description: Services retrieved successfully
 */
router.get(
    "/",
    serviceController.getAllServices
);

/**
 * @swagger
 * /services/{id}:
 *   get:
 *     summary: Get service by ID
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Service retrieved successfully
 *       404:
 *         description: Service not found
 */
router.get(
    "/:id",
    serviceController.getService
);

// =====================================
// Protected Routes
// =====================================

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Create a new service
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             name: AI Consulting
 *             description: Enterprise AI consulting and architecture services.
 *     responses:
 *       201:
 *         description: Service created successfully
 *       400:
 *         description: Validation error
 */
router.post(
    "/",
    authenticate,
    adminOnly,
    validate,
    validateService,
    serviceController.createService
);

module.exports = router;