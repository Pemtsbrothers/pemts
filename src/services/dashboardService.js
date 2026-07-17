const dashboardModel = require("../models/dashboardModel");

// =====================================
// Dashboard Service
// =====================================

const getDashboardStats = async () => {

    const stats = await dashboardModel.getDashboardStats();

    return {
        users: stats.users,
        projects: stats.projects,
        services: stats.services,
        planningProjects: stats.planningProjects,
        developmentProjects: stats.developmentProjects,
        completedProjects: stats.completedProjects
    };

};

module.exports = {
    getDashboardStats
};
