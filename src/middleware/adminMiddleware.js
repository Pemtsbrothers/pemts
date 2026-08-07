// =====================================
// Admin Authorization Middleware
// =====================================

function adminOnly(req, res, next) {

    if (!req.user) {

        return res.status(401).json({
            success: false,
            message: "Authentication required.",
            data: null,
            meta: {
                timestamp: new Date().toISOString()
            }
        });

    }

    if (req.user.role !== "admin") {

        return res.status(403).json({
            success: false,
            message: "Access denied. Admins only.",
            data: null,
            meta: {
                timestamp: new Date().toISOString()
            }
        });

    }

    next();

}

module.exports = adminOnly;