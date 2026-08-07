const jwt = require("jsonwebtoken");

// =====================================
// Authentication Middleware
// =====================================

function authenticate(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {

        return res.status(401).json({
            success: false,
            message: "Access denied. No token provided.",
            data: null,
            meta: {
                timestamp: new Date().toISOString()
            }
        });

    }

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "pemts-development-secret"
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token.",
            data: null,
            meta: {
                timestamp: new Date().toISOString()
            }
        });

    }

}

module.exports = authenticate;