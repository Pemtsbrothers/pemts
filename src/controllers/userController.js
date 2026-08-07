const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");

const {
    successResponse,
    errorResponse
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
// =====================================

const deleteUser = asyncHandler(async (req, res) => {

    await userService.deleteUser(req.params.id);

    return successResponse(
        res,
        null,
        "User deleted successfully."
    );

});

module.exports = {
    profile,
    getUsers,
    getUser,
    updateUser,
    deleteUser
};