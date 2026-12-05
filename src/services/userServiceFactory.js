function createUserService(userModel) {
    if (!userModel) {
        throw new TypeError("User model is required.");
    }

    async function getUsers() {
        return userModel.getAllUsers();
    }

    async function getUser(id) {
        const user = await userModel.findUserById(id);

        if (!user) {
            throw new Error("User not found.");
        }

        return user;
    }

    async function updateUser(id, data) {
        const user = await userModel.findUserById(id);

        if (!user) {
            throw new Error("User not found.");
        }

        await userModel.updateUser(id, data);

        return userModel.findUserById(id);
    }

    async function updateUserProfile(id, data) {
        const user = await userModel.findUserById(id);

        if (!user) {
            throw new Error("User not found.");
        }

        await userModel.updateUserProfile(id, data);

        return userModel.findUserById(id);
    }

    async function deleteUser(id) {
        const user = await userModel.findUserById(id);

        if (!user) {
            throw new Error("User not found.");
        }

        return userModel.deleteUser(id);
    }

    return {
        getUsers,
        getUser,
        updateUser,
        updateUserProfile,
        deleteUser
    };
}

module.exports = { createUserService };
