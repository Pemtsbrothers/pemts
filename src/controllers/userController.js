const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// My Profile
// =====================================

const profile = asyncHandler(async (req, res) => {

    const user = await userService.getUser(req.user.id);

    res.json({
        success: true,
        data: user
    });

});

// =====================================
// Get All Users
// =====================================

const getUsers = asyncHandler(async (req, res) => {

    const users = await userService.getUsers();

    res.json({
        success: true,
        data: users
    });

});

// =====================================
// Get User By ID
// =====================================

const getUser = asyncHandler(async (req, res) => {

    const user = await userService.getUser(req.params.id);

    res.json({
        success: true,
        data: user
    });

});

// =====================================
// Update User
// =====================================

const updateUser = asyncHandler(async (req, res) => {

    const user = await userService.updateUser(
        req.params.id,
        req.body
    );

    res.json({
        success: true,
        message: "User updated successfully.",
        data: user
    });

});

// =====================================
// Delete User
// =====================================

const deleteUser = asyncHandler(async (req, res) => {

    await userService.deleteUser(req.params.id);

    res.json({
        success: true,
        message: "User deleted successfully."
    });

});

module.exports = {
    profile,
    getUsers,
    getUser,
    updateUser,
    deleteUser
};