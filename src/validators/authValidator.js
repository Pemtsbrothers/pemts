const { errorResponse } = require("../utils/apiResponse");

// =====================================
// Register Validator
// =====================================

function validateRegister(req, res, next) {

    const {
        fullName,
        email,
        password
    } = req.body;

    if (!fullName || fullName.trim().length < 3) {
        return errorResponse(
            res,
            "Full name must be at least 3 characters.",
            400
        );
    }

    if (!email || !email.includes("@")) {
        return errorResponse(
            res,
            "A valid email is required.",
            400
        );
    }

    if (!password || password.length < 6) {
        return errorResponse(
            res,
            "Password must be at least 6 characters.",
            400
        );
    }

    next();

}

// =====================================
// Login Validator
// =====================================

function validateLogin(req, res, next) {

    const {
        email,
        password
    } = req.body;

    if (!email) {
        return errorResponse(
            res,
            "Email is required.",
            400
        );
    }

    if (!password) {
        return errorResponse(
            res,
            "Password is required.",
            400
        );
    }

    next();

}

module.exports = {
    validateRegister,
    validateLogin
};