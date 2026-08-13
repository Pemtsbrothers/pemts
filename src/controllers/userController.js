const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");

const {
    successResponse
} = require("../utils/apiResponse");

// =====================================
// My Profile
// =====================================

const profile = asyncHandler(async (req, res) => {

    const user = await userService.getUser(req.user.id);

    return successResponse(
        res,
        user,
        "Profile retrieved successfully."
    );

});

// =====================================
// Update My Profile
// =====================================

const updateProfile = asyncHandler(async (req, res) => {

    const user = await userService.updateUserProfile(
        req.user.id,
        req.body
    );

    return successResponse(
        res,
        user,
        "Profile updated successfully."
    );

});

// =====================================
// Get All Users
// =====================================

const getUsers = asyncHandler(async (req, res) => {

    const users = await userService.getUsers();

    return successResponse(
        res,
        users,
        "Users retrieved successfully."
    );

});

// =====================================
// Get User By ID
// =====================================

const getUser = asyncHandler(async (req, res) => {

    const user = await userService.getUser(req.params.id);

    return successResponse(
        res,
        user,
        "User retrieved successfully."
    );

});

// =====================================
// Update User
// Admin Only
// =====================================

const updateUser = asyncHandler(async (req, res) => {

    const user = await userService.updateUser(
        req.params.id,
        req.body
    );

    return successResponse(
        res,
        user,
        "User updated successfully."
    );

});

// =====================================
// Delete User
// Admin Only
// =====================================

const deleteUser = asyncHandler(async (req, res) => {

    await userService.deleteUser(req.params.id);

    return successResponse(
        res,
        null,
        "User deleted successfully."
    );

});

// =====================================
// Exports
// =====================================

module.exports = {
    profile,
    updateProfile,
    getUsers,
    getUser,
    updateUser,
    deleteUser
};