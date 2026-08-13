const { errorResponse } = require("../utils/apiResponse");

// =====================================
// Validate User Account Update
// Admin Only
// =====================================

function validateUserUpdate(req, res, next) {

    const {
        fullName,
        role
    } = req.body;

    // =====================================
    // Full Name
    // =====================================

    if (fullName !== undefined) {

        if (
            typeof fullName !== "string" ||
            fullName.trim().length < 3
        ) {

            return errorResponse(
                res,
                "Full name must be at least 3 characters.",
                400
            );

        }

    }

    // =====================================
    // Role
    // =====================================

    if (role !== undefined) {

        const roles = [
            "admin",
            "user"
        ];

        if (!roles.includes(role)) {

            return errorResponse(
                res,
                "Role must be either admin or user.",
                400
            );

        }

    }

    next();

}

// =====================================
// Validate User Profile Update
// Logged-in User
// =====================================

function validateUserProfileUpdate(req, res, next) {

    const {
        displayName,
        username,
        avatar,
        bio
    } = req.body;

        const fields = [
        displayName,
        username,
        avatar,
        bio
    ];

    if (fields.every(field => field === undefined)) {

        return errorResponse(
            res,
            "At least one profile field is required.",
            400
        );

    }

    // =====================================
    // Display Name
    // =====================================

    if (displayName !== undefined) {

        if (
            typeof displayName !== "string" ||
            displayName.trim().length < 2
        ) {

            return errorResponse(
                res,
                "Display name must be at least 2 characters.",
                400
            );

        }

    }

    // =====================================
    // Username
    // =====================================

    if (username !== undefined) {

        if (
            typeof username !== "string" ||
            username.trim().length < 3
        ) {

            return errorResponse(
                res,
                "Username must be at least 3 characters.",
                400
            );

        }

        if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {

            return errorResponse(
                res,
                "Username can only contain letters, numbers, and underscores.",
                400
            );

        }

    }

    // =====================================
    // Avatar
    // =====================================

    if (avatar !== undefined) {

        if (typeof avatar !== "string") {

            return errorResponse(
                res,
                "Avatar must be a valid string.",
                400
            );

        }

    }

    // =====================================
    // Bio
    // =====================================

    if (bio !== undefined) {

        if (typeof bio !== "string") {

            return errorResponse(
                res,
                "Bio must be a string.",
                400
            );

        }

        if (bio.trim().length > 500) {

            return errorResponse(
                res,
                "Bio must not exceed 500 characters.",
                400
            );

        }

    }

    next();

}

module.exports = {
    validateUserUpdate,
    validateUserProfileUpdate
};
