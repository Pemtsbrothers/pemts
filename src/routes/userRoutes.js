const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const userController = require("../controllers/userController");

// Protected profile endpoint
router.get(
    "/me",
    authenticate,
    userController.profile
);

// Admin-only test route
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
