const jwt = require("jsonwebtoken");

// =====================================
// JWT Configuration
// =====================================

const SECRET =
    process.env.JWT_SECRET ||
    "pemts-development-secret";

// =====================================
// Generate JWT
// =====================================

function generateToken(user) {

    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        SECRET,
        {
            expiresIn: "7d"
        }
    );

}

// =====================================
// Verify JWT
// =====================================

function verifyToken(token) {

    return jwt.verify(
        token,
        SECRET
    );

}

module.exports = {
    generateToken,
    verifyToken
};