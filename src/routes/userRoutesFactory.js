function createUserRoutes({
    userController,
    authenticate,
    adminOnly,
    validateUserUpdate,
    validateUserProfileUpdate,
    createRouter = () => require("express").Router()
} = {}) {
    const requiredControllers = [
        "profile",
        "updateProfile",
        "getUsers",
        "getUser",
        "updateUser",
        "deleteUser"
    ];

    if (!userController ||
        requiredControllers.some(name => typeof userController[name] !== "function")) {
        throw new TypeError("A complete user controller is required.");
    }

    const dependencies = {
        authenticate,
        adminOnly,
        validateUserUpdate,
        validateUserProfileUpdate
    };

    const missing = Object.entries(dependencies)
        .filter(([, value]) => typeof value !== "function")
        .map(([name]) => name);

    if (missing.length > 0) {
        throw new TypeError(
            `Missing user route middleware: ${missing.join(", ")}`
        );
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("A router factory is required.");
    }

    const router = createRouter();

    /**
     * @swagger
     * tags:
     *   - name: Users
     *     description: User management endpoints
     */

    /**
     * @swagger
     * /users/me:
     *   get:
     *     summary: Get logged-in user profile
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Profile retrieved successfully
     *       401:
     *         description: Unauthorized
     */
    router.get("/me", authenticate, userController.profile);

    /**
     * @swagger
     * /users/me:
     *   patch:
     *     summary: Update logged-in user profile
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               displayName:
     *                 type: string
     *                 example: Peter Talabi
     *               username:
     *                 type: string
     *                 example: peter_talabi
     *               avatar:
     *                 type: string
     *                 example: https://example.com/avatar.jpg
     *               bio:
     *                 type: string
     *                 example: Building PEMTS with purpose.
     *     responses:
     *       200:
     *         description: Profile updated successfully
     *       400:
     *         description: Validation error
     *       401:
     *         description: Unauthorized
     *       404:
     *         description: User not found
     */
    router.patch(
        "/me",
        authenticate,
        validateUserProfileUpdate,
        userController.updateProfile
    );

    /**
     * @swagger
     * /users:
     *   get:
     *     summary: Get all users
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Users retrieved successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden
     */
    router.get(
        "/",
        authenticate,
        adminOnly,
        userController.getUsers
    );

    /**
     * @swagger
     * /users/{id}:
     *   get:
     *     summary: Get user by ID
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User retrieved successfully
     *       404:
     *         description: User not found
     */
    router.get(
        "/:id",
        authenticate,
        adminOnly,
        userController.getUser
    );

    /**
     * @swagger
     * /users/{id}:
     *   put:
     *     summary: Update user
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           example:
     *             fullName: Atlas Administrator
     *             role: admin
     *     responses:
     *       200:
     *         description: User updated successfully
     *       400:
     *         description: Validation error
     *       404:
     *         description: User not found
     */
    router.put(
        "/:id",
        authenticate,
        adminOnly,
        validateUserUpdate,
        userController.updateUser
    );

    /**
     * @swagger
     * /users/{id}:
     *   delete:
     *     summary: Delete user
     *     tags: [Users]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: User deleted successfully
     *       404:
     *         description: User not found
     */
    router.delete(
        "/:id",
        authenticate,
        adminOnly,
        userController.deleteUser
    );

    // Admin Test Route
    router.get(
        "/admin",
        authenticate,
        adminOnly,
        (req, res) => {
            res.json({
                success: true,
                message: "Welcome, Admin!",
                data: req.user,
                meta: {
                    timestamp: new Date().toISOString()
                }
            });
        }
    );

    return router;
}

module.exports = { createUserRoutes };
