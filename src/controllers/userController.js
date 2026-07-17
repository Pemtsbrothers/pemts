const userModel = require("../models/userModel");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Get Current User Profile
// =====================================

const profile = asyncHandler(async (req, res) => {

    const user = await userModel.findUserById(req.user.id);

    if (!user) {

        const error = new Error("User not found.");
        error.status = 404;

        throw error;

    }

    res.json({
        success: true,
        data: user
    });

});

module.exports = {
    profile
};
