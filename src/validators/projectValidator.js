const { errorResponse } = require("../utils/apiResponse");

// =====================================
// Allowed Project Statuses
// =====================================

const allowedStatus = [
    "Planning",
    "In Progress",
    "Completed",
    "Archived"
];

// =====================================
// Project Validator
// =====================================

function validateProject(req, res, next) {

    const {
        name,
        category,
        status,
        description
    } = req.body;

    // Name
    if (!name || name.trim().length < 3) {
        return errorResponse(
            res,
            "Project name must be at least 3 characters.",
            400
        );
    }

    // Category
    if (!category || category.trim().length === 0) {
        return errorResponse(
            res,
            "Project category is required.",
            400
        );
    }

    // Status
    if (!allowedStatus.includes(status)) {
        return errorResponse(
            res,
            "Status must be one of: Planning, In Progress, Completed, Archived.",
            400
        );
    }

    // Description
    if (!description || description.trim().length < 10) {
        return errorResponse(
            res,
            "Description must be at least 10 characters.",
            400
        );
    }

    next();

}

module.exports = validateProject;