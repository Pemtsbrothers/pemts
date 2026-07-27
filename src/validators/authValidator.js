// =====================================
// Authentication Validator
// =====================================

function validateRegister(req, res, next) {

    const {
        fullName,
        email,
        password
    } = req.body;

    if (!fullName || fullName.trim().length < 3) {
        return res.status(400).json({
            success: false,
            message: "Full name must be at least 3 characters."
        });
    }

    if (!email || !email.includes("@")) {
        return res.status(400).json({
            success: false,
            message: "A valid email is required."
        });
    }

    if (!password || password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters."
        });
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
        return res.status(400).json({
            success: false,
            message: "Email is required."
        });
    }

    if (!password) {
        return res.status(400).json({
            success: false,
            message: "Password is required."
        });
    }

    next();

}

module.exports = {
    validateRegister,
    validateLogin
};