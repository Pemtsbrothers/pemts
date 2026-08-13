const userModel = require("../models/userModel");

// =====================================
// Get All Users
// =====================================

async function getUsers() {

    return await userModel.getAllUsers();

}

// =====================================
// Get User By ID
// =====================================

async function getUser(id) {

    const user = await userModel.findUserById(id);

    if (!user) {
        throw new Error("User not found.");
    }

    return user;

}

// =====================================
// Update User Account
// Admin Only
// =====================================

async function updateUser(id, data) {

    const user = await userModel.findUserById(id);

    if (!user) {
        throw new Error("User not found.");
    }

    const fullName =
        data.fullName ?? user.fullName;

    const role =
        data.role ?? user.role;

    await userModel.updateUser(
        id,
        fullName,
        role
    );

    return await userModel.findUserById(id);

}

// =====================================
// Update User Profile
// Logged-in User
// =====================================

async function updateUserProfile(id, data) {

    const user = await userModel.findUserById(id);

    if (!user) {
        throw new Error("User not found.");
    }

    const displayName =
        data.displayName ?? user.displayName;

    const username =
        data.username ?? user.username;

    const avatar =
        data.avatar ?? user.avatar;

    const bio =
        data.bio ?? user.bio;

    await userModel.updateUserProfile(
        id,
        displayName,
        username,
        avatar,
        bio
    );

    return await userModel.findUserById(id);

}

// =====================================
// Delete User
// =====================================

async function deleteUser(id) {

    const user = await userModel.findUserById(id);

    if (!user) {
        throw new Error("User not found.");
    }

    await userModel.deleteUser(id);

    return;

}

// =====================================
// Exports
// =====================================

module.exports = {
    getUsers,
    getUser,
    updateUser,
    updateUserProfile,
    deleteUser
};