// =====================================
// Service Validator
// =====================================

function validateService(req, res, next) {

    const {
        name,
        description
    } = req.body;

    if (!name || name.trim().length < 3) {
        return res.status(400).json({
            success: false,
            message: "Service name must be at least 3 characters."
        });
    }

    if (!description || description.trim().length < 10) {
        return res.status(400).json({
            success: false,
            message: "Description must be at least 10 characters."
        });
    }

    next();

}

module.exports = validateService;