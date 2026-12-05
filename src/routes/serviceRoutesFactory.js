function createServiceRoutes({
    serviceController,
    authenticate,
    adminOnly,
    validate,
    validateService,
    createRouter = () => require("express").Router()
} = {}) {
    if (!serviceController ||
        typeof serviceController.getAllServices !== "function" ||
        typeof serviceController.getService !== "function" ||
        typeof serviceController.createService !== "function") {
        throw new TypeError("A complete service controller is required.");
    }

    const middleware = {
        authenticate,
        adminOnly,
        validate,
        validateService
    };

    const missingMiddleware = Object.entries(middleware)
        .filter(([, handler]) => typeof handler !== "function")
        .map(([name]) => name);

    if (missingMiddleware.length > 0) {
        throw new TypeError(
            `Missing service route middleware: ${missingMiddleware.join(", ")}`
        );
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("A router factory is required.");
    }

    const router = createRouter();

    /**
     * @swagger
     * tags:
     *   - name: Services
     *     description: Service management
     */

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
    router.get("/", serviceController.getAllServices);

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
    router.get("/:id", serviceController.getService);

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

    return router;
}

module.exports = { createServiceRoutes };
