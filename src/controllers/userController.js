const userService = require("../services/userService");

// =====================================
// My Profile
// =====================================

async function profile(req, res) {

    try {

        const user = await userService.getUser(req.user.id);

        res.json({
            success: true,
            data: user
        });

    } catch (error) {

        res.status(404).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Get All Users
// =====================================

async function getUsers(req, res) {

    try {

        const users = await userService.getUsers();

        res.json({
            success: true,
            data: users
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Get User By ID
// =====================================

async function getUser(req, res) {

    try {

        const user = await userService.getUser(req.params.id);

        res.json({
            success: true,
            data: user
        });

    } catch (error) {

        res.status(404).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Update User
// =====================================

async function updateUser(req, res) {

    try {

        const user = await userService.updateUser(
            req.params.id,
            req.body
        );

        res.json({
            success: true,
            message: "User updated successfully.",
            data: user
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Delete User
// =====================================

async function deleteUser(req, res) {

    try {

        await userService.deleteUser(req.params.id);

        res.json({
            success: true,
            message: "User deleted successfully."
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

}

module.exports = {
    profile,
    getUsers,
    getUser,
    updateUser,
    deleteUser
};