function createProjectRoutes({
    projectController,
    authenticate,
    adminOnly,
    validateProject,
    validate,
    createRouter = () => require("express").Router()
} = {}) {
    if (!projectController ||
        typeof projectController.getAllProjects !== "function" ||
        typeof projectController.getProjectById !== "function" ||
        typeof projectController.createProject !== "function" ||
        typeof projectController.updateProject !== "function" ||
        typeof projectController.deleteProject !== "function") {
        throw new TypeError("A complete project controller is required.");
    }

    const middleware = {
        authenticate,
        adminOnly,
        validateProject,
        validate
    };

    const missingMiddleware = Object.entries(middleware)
        .filter(([, handler]) => typeof handler !== "function")
        .map(([name]) => name);

    if (missingMiddleware.length > 0) {
        throw new TypeError(
            `Missing project route middleware: ${missingMiddleware.join(", ")}`
        );
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("A router factory is required.");
    }

    const router = createRouter();

    /**
     * @swagger
     * tags:
     *   - name: Projects
     *     description: Project management endpoints
     */

    /**
     * @swagger
     * /projects:
     *   get:
     *     summary: Retrieve all projects
     *     tags: [Projects]
     *     responses:
     *       200:
     *         description: Projects retrieved successfully
     */
    router.get("/", projectController.getAllProjects);

    /**
     * @swagger
     * /projects/{id}:
     *   get:
     *     summary: Retrieve a project by ID
     *     tags: [Projects]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *     responses:
     *       200:
     *         description: Project retrieved successfully
     *       404:
     *         description: Project not found
     */
    router.get("/:id", projectController.getProjectById);

    /**
     * @swagger
     * /projects:
     *   post:
     *     summary: Create a new project
     *     tags: [Projects]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           example:
     *             name: Samuel AI
     *             category: Artificial Intelligence
     *             status: Planning
     *             description: PEMTS intelligent orchestration platform.
     *     responses:
     *       201:
     *         description: Project created successfully
     *       400:
     *         description: Validation failed
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden
     */
    router.post(
        "/",
        authenticate,
        adminOnly,
        validateProject,
        validate,
        projectController.createProject
    );

    /**
     * @swagger
     * /projects/{id}:
     *   put:
     *     summary: Update an existing project
     *     tags: [Projects]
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
     *             name: Samuel AI
     *             category: Artificial Intelligence
     *             status: In Progress
     *             description: Updated project description.
     *     responses:
     *       200:
     *         description: Project updated successfully
     *       400:
     *         description: Validation failed
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden
     *       404:
     *         description: Project not found
     */
    router.put(
        "/:id",
        authenticate,
        adminOnly,
        validateProject,
        validate,
        projectController.updateProject
    );

    /**
     * @swagger
     * /projects/{id}:
     *   delete:
     *     summary: Delete a project
     *     tags: [Projects]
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
     *         description: Project deleted successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden
     *       404:
     *         description: Project not found
     */
    router.delete(
        "/:id",
        authenticate,
        adminOnly,
        projectController.deleteProject
    );

    return router;
}

module.exports = { createProjectRoutes };
