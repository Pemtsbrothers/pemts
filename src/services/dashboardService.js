const userModel = require("../models/userModel");
const projectModel = require("../models/projectModel");

// =====================================
// Dashboard Statistics
// =====================================

async function getDashboardStats() {

    const totalUsers = await userModel.countUsers();

    const totalProjects = await projectModel.countProjects();

    return {
        totalUsers,
        totalProjects
    };

}

module.exports = {
    getDashboardStats
};