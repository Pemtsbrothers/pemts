// =====================================
// Project Validator
// =====================================

const allowedStatus = [
    "Planning",
    "In Progress",
    "Completed",
    "Archived"
];

function validateProject(req, res, next) {

    const {
        name,
        category,
        status,
        description
    } = req.body;

    // Name
    if (!name || name.trim().length < 3) {
        return res.status(400).json({
            success: false,
            message: "Project name must be at least 3 characters."
        });
    }

    // Category
    if (!category || category.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Project category is required."
        });
    }

    // Status
    if (!allowedStatus.includes(status)) {
        return res.status(400).json({
            success: false,
            message:
                "Status must be one of: Planning, In Progress, Completed, Archived"
        });
    }

    // Description
    if (!description || description.trim().length < 10) {
        return res.status(400).json({
            success: false,
            message:
                "Description must be at least 10 characters."
        });
    }

    next();

}

module.exports = validateProject;