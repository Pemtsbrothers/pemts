const { errorResponse } = require("../utils/apiResponse");

// =====================================
// User Validator
// =====================================

function validateUserUpdate(req, res, next) {

    const {
        fullName,
        email,
        role
    } = req.body;

    // =====================================
    // Full Name
    // =====================================

    if (fullName !== undefined) {

        if (fullName.trim().length < 3) {

            return errorResponse(
                res,
                "Full name must be at least 3 characters.",
                400
            );

        }

    }

    // =====================================
    // Email
    // =====================================

    if (email !== undefined) {

        if (!email.includes("@")) {

            return errorResponse(
                res,
                "A valid email is required.",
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

module.exports = validateUserUpdate;