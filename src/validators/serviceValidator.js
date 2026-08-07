const { errorResponse } = require("../utils/apiResponse");

// =====================================
// Service Validator
// =====================================

function validateService(req, res, next) {

    const {
        name,
        description
    } = req.body;

    if (!name || name.trim().length < 3) {

        return errorResponse(
            res,
            "Service name must be at least 3 characters.",
            400
        );

    }

    if (!description || description.trim().length < 10) {

        return errorResponse(
            res,
            "Description must be at least 10 characters.",
            400
        );

    }

    next();

}

module.exports = validateService;