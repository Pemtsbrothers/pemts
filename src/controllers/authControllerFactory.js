function createAuthController({ authService, asyncHandler } = {}) {
    if (!authService || !asyncHandler) {
        throw new TypeError(
            "Authentication service and async handler are required."
        );
    }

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

    return { register, login };
}

module.exports = { createAuthController };
