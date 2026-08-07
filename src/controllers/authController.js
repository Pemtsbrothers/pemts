const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Register
// =====================================

const register = asyncHandler(async (req, res) => {

    const user = await authService.registerUser(req.body);

    res.status(201).json({
        success: true,
        message: "User registered successfully.",
        data: user,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Login
// =====================================

const login = asyncHandler(async (req, res) => {

    const user = await authService.loginUser(req.body);

    res.status(200).json({
        success: true,
        message: "Login successful.",
        data: user,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = {
    register,
    login
};