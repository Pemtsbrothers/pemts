function createUserController({
    userService,
    asyncHandler,
    successResponse
} = {}) {
    if (!userService || !asyncHandler || typeof successResponse !== "function") {
        throw new TypeError(
            "User service, async handler, and success response helper are required."
        );
    }

    const profile = asyncHandler(async (req, res) => {
        const user = await userService.getUser(req.user.id);

        return successResponse(
            res,
            user,
            "Profile retrieved successfully."
        );
    });

    const updateProfile = asyncHandler(async (req, res) => {
        const user = await userService.updateUserProfile(
            req.user.id,
            req.body
        );

        return successResponse(
            res,
            user,
            "Profile updated successfully."
        );
    });

    const getUsers = asyncHandler(async (req, res) => {
        const users = await userService.getUsers();

        return successResponse(
            res,
            users,
            "Users retrieved successfully."
        );
    });

    const getUser = asyncHandler(async (req, res) => {
        const user = await userService.getUser(req.params.id);

        return successResponse(
            res,
            user,
            "User retrieved successfully."
        );
    });

    const updateUser = asyncHandler(async (req, res) => {
        const user = await userService.updateUser(
            req.params.id,
            req.body
        );

        return successResponse(
            res,
            user,
            "User updated successfully."
        );
    });

    const deleteUser = asyncHandler(async (req, res) => {
        await userService.deleteUser(req.params.id);

        return successResponse(
            res,
            null,
            "User deleted successfully."
        );
    });

    return {
        profile,
        updateProfile,
        getUsers,
        getUser,
        updateUser,
        deleteUser
    };
}

module.exports = { createUserController };
