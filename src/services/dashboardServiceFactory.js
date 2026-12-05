function createDashboardService({ userModel, projectModel } = {}) {
    if (!userModel || !projectModel) {
        throw new TypeError(
            "User and project models are required for the dashboard service."
        );
    }

    async function getDashboardStats() {
        const [totalUsers, totalProjects] = await Promise.all([
            userModel.countUsers(),
            projectModel.countProjects()
        ]);

        return {
            totalUsers,
            totalProjects
        };
    }

    return { getDashboardStats };
}

module.exports = { createDashboardService };
