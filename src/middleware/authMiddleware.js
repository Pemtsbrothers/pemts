const jwt = require("jsonwebtoken");

// =====================================
// Authentication Middleware
// =====================================

function authenticate(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Access denied. No token provided."
        });
    }

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "pemts-secret-key"
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });

    }

}

module.exports = authenticate;
