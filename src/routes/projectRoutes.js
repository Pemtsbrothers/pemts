const express = require("express");

const router = express.Router();

const projectController = require("../controllers/projectController");

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// =====================================
// Public Routes
// =====================================

router.get("/", projectController.getAllProjects);

router.get("/:id", projectController.getProjectById);

// =====================================
// Protected Routes
// =====================================

router.post(
    "/",
    authenticate,
    adminOnly,
    projectController.createProject
);

router.put(
    "/:id",
    authenticate,
    adminOnly,
    projectController.updateProject
);

router.delete(
    "/:id",
    authenticate,
    adminOnly,
    projectController.deleteProject
);

module.exports = router;
