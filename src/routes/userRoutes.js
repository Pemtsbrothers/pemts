const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const userController = require("../controllers/userController");

// =====================================
// Logged-in User
// =====================================

router.get(
    "/me",
    authenticate,
    userController.profile
);

// =====================================
// Admin Routes
// =====================================

// Get all users
router.get(
    "/",
    authenticate,
    adminOnly,
    userController.getUsers
);

// Get one user
router.get(
    "/:id",
    authenticate,
    adminOnly,
    userController.getUser
);

// Update user
router.put(
    "/:id",
    authenticate,
    adminOnly,
    userController.updateUser
);

// Delete user
router.delete(
    "/:id",
    authenticate,
    adminOnly,
    userController.deleteUser
);

// =====================================
// Admin Test
// =====================================

router.get(
    "/admin",
    authenticate,
    adminOnly,
    (req, res) => {

        res.json({
            success: true,
            message: "Welcome, Admin!",
            user: req.user
        });

    }
);

module.exports = router;