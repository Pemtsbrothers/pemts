const db = require("../config/database");

// =====================================
// Get All Projects
// =====================================

function getAllProjects() {

    return new Promise((resolve, reject) => {

        db.all(
            `
            SELECT *
            FROM projects
            ORDER BY id DESC
            `,
            [],
            (err, rows) => {

                if (err) {
                    return reject(err);
                }

                resolve(rows);

            }
        );

    });

}

// =====================================
// Get Project By ID
// =====================================

function getProjectById(id) {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            `,
            [id],
            (err, row) => {

                if (err) {
                    return reject(err);
                }

                resolve(row);

            }
        );

    });

}

// =====================================
// Create Project
// =====================================

function createProject(project) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            INSERT INTO projects (
                name,
                category,
                status,
                description
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                project.name,
                project.category,
                project.status,
                project.description
            ],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve({
                    id: this.lastID,
                    ...project
                });

            }
        );

    });

}

// =====================================
// Update Project
// =====================================

function updateProject(id, project) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            UPDATE projects
            SET
                name = ?,
                category = ?,
                status = ?,
                description = ?
            WHERE id = ?
            `,
            [
                project.name,
                project.category,
                project.status,
                project.description,
                id
            ],
            function (err) {

                if (err) {
                    return reject(err);
                }

                if (this.changes === 0) {
                    return resolve(null);
                }

                resolve({
                    id,
                    ...project
                });

            }
        );

    });

}

// =====================================
// Delete Project
// =====================================

function deleteProject(id) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            DELETE FROM projects
            WHERE id = ?
            `,
            [id],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve(this.changes > 0);

            }
        );

    });

}

// =====================================
// Count Projects
// =====================================

function countProjects() {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT COUNT(*) AS total
            FROM projects
            `,
            [],
            (err, row) => {

                if (err) {
                    return reject(err);
                }

                resolve(row.total);

            }
        );

    });

}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    countProjects
};