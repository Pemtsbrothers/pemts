const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const userController = require("../controllers/userController");
const validateUserUpdate = require("../validators/userValidator");

// =====================================
// Logged-in User
// =====================================

router.get(
    "/me",
    /**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get logged-in user profile
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned successfully
 *       401:
 *         description: Unauthorized
 */
    authenticate,
    userController.profile
);

// =====================================
// Admin Routes
// =====================================

// Get all users
router.get(
    "/",
    /**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 */
    authenticate,
    adminOnly,
    userController.getUsers
);

// Get one user
router.get(
    "/:id",
    /**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags:
 *       - Users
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
 *         description: User found
 *       404:
 *         description: User not found
 */
    authenticate,
    adminOnly,
    userController.getUser
);

// Update user
router.put(
    /**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update a user
 *     tags:
 *       - Users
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
 *         description: User updated
 */
    "/:id",
    authenticate,
    adminOnly,
    validateUserUpdate,
    userController.updateUser
);

// Delete user
router.delete(
    /**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags:
 *       - Users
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
 *         description: User deleted
 */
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