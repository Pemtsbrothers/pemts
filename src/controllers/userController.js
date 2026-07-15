const userModel = require("../models/userModel");

async function profile(req, res) {

    try {

        const user = await userModel.findUserById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json({
            success: true,
            data: user
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: "Internal server error."
        });

    }

}

module.exports = {
    profile
};
