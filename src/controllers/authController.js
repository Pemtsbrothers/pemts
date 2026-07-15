const authService = require("../services/authService");

// ==============================
// Register
// ==============================

async function register(req, res) {

    try {

        const user = await authService.registerUser(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully.",
            data: user
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

}

// ==============================
// Login
// ==============================

async function login(req, res) {

    try {

        const user = await authService.loginUser(req.body);

        res.status(200).json({
            success: true,
            message: "Login successful.",
            data: user
        });

    } catch (error) {

        res.status(401).json({
            success: false,
            message: error.message
        });

    }

}

module.exports = {
    register,
    login
};
