const express = require("express");

const router = express.Router();

const apiController = require("../controllers/apiController");

/**
 * @swagger
 * tags:
 *   - name: API
 *     description: PEMTS public API information and system endpoints
 */

// =====================================
// Public API Routes
// =====================================

/**
 * @swagger
 * /:
 *   get:
 *     summary: API home
 *     tags: [API]
 *     responses:
 *       200:
 *         description: API information returned successfully
 */
router.get(
    "/",
    apiController.getHome
);

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Service health returned successfully
 */
router.get(
    "/health",
    apiController.getHealth
);

/**
 * @swagger
 * /version:
 *   get:
 *     summary: Get current API version
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Version information returned successfully
 */
router.get(
    "/version",
    apiController.getVersion
);

/**
 * @swagger
 * /samuel:
 *   get:
 *     summary: Samuel AI information
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Samuel AI information returned successfully
 */
router.get(
    "/samuel",
    apiController.getSamuel
);

/**
 * @swagger
 * /roadmap:
 *   get:
 *     summary: PEMTS roadmap
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Roadmap returned successfully
 */
router.get(
    "/roadmap",
    apiController.getRoadmap
);

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Public services overview
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Services returned successfully
 */
router.get(
    "/services",
    apiController.getServices
);

/**
 * @swagger
 * /company:
 *   get:
 *     summary: Company information
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Company information returned successfully
 */
router.get(
    "/company",
    apiController.getCompany
);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Public projects overview
 *     tags: [API]
 *     responses:
 *       200:
 *         description: Projects returned successfully
 */
router.get(
    "/projects",
    apiController.getProjects
);

module.exports = router;