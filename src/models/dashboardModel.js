const db = require("../config/database");

// =====================================
// Dashboard Statistics Model
// =====================================

const getDashboardStats = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                (SELECT COUNT(*) FROM users) AS users,
                (SELECT COUNT(*) FROM projects) AS projects,
                (SELECT COUNT(*) FROM services) AS services,
                (SELECT COUNT(*) FROM projects WHERE status='Planning') AS planningProjects,
                (SELECT COUNT(*) FROM projects WHERE status='Development') AS developmentProjects,
                (SELECT COUNT(*) FROM projects WHERE status='Completed') AS completedProjects
        `;

        db.get(sql, [], (err, row) => {

            if (err) {
                return reject(err);
            }

            resolve(row);

        });

    });

};

module.exports = {
    getDashboardStats
};
