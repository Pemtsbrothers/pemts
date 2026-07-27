// =====================================
// User Validator
// =====================================

function validateUserUpdate(req, res, next) {

    const {
        fullName,
        email,
        role
    } = req.body;

    // Full Name
    if (fullName !== undefined) {

        if (fullName.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Full name must be at least 3 characters."
            });
        }

    }

    // Email
    if (email !== undefined) {

        if (!email.includes("@")) {
            return res.status(400).json({
                success: false,
                message: "A valid email is required."
            });
        }

    }

    // Role
    if (role !== undefined) {

        const roles = [
            "admin",
            "user"
        ];

        if (!roles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role must be either admin or user."
            });
        }

    }

    next();

}

module.exports = validateUserUpdate;