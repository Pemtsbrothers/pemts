function createAuthRoutes({
    authController,
    createRouter = () => require("express").Router()
} = {}) {
    if (!authController ||
        typeof authController.register !== "function" ||
        typeof authController.login !== "function") {
        throw new TypeError("A complete authentication controller is required.");
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("A router factory is required.");
    }

    const router = createRouter();

    /**
     * @swagger
     * tags:
     *   - name: Authentication
     *     description: User authentication endpoints
     */

    /**
     * @swagger
     * /auth/register:
     *   post:
     *     summary: Register a new user
     *     tags: [Authentication]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           example:
     *             fullName: Atlas Administrator
     *             email: atlas@example.com
     *             password: atlas123
     *     responses:
     *       201:
     *         description: User registered successfully
     *       400:
     *         description: Validation error
     */
    router.post("/register", authController.register);

    /**
     * @swagger
     * /auth/login:
     *   post:
     *     summary: Login an existing user
     *     tags: [Authentication]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           example:
     *             email: atlas@example.com
     *             password: atlas123
     *     responses:
     *       200:
     *         description: Login successful
     *       401:
     *         description: Invalid credentials
     */
    router.post("/login", authController.login);

    return router;
}

module.exports = { createAuthRoutes };
