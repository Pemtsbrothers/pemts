const db = require("../config/database");

// Get all projects
const getAllProjects = (callback) => {
    db.all(
        "SELECT * FROM projects ORDER BY id DESC",
        [],
        callback
    );
};

// Get project by ID
const getProjectById = (id, callback) => {
    db.get(
        "SELECT * FROM projects WHERE id = ?",
        [id],
        callback
    );
};

// Create project
const createProject = (project, callback) => {

    const sql = `
        INSERT INTO projects
        (name, category, status, description)
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            project.name,
            project.category,
            project.status,
            project.description
        ],
        function(err) {

            if (err) {
                callback(err);
                return;
            }

            callback(null, {
                id: this.lastID,
                ...project
            });

        }
    );
};

// Update project
const updateProject = (id, project, callback) => {

    const sql = `
        UPDATE projects
        SET
            name = ?,
            category = ?,
            status = ?,
            description = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            project.name,
            project.category,
            project.status,
            project.description,
            id
        ],
        function(err) {

            if (err) {
                callback(err);
                return;
            }

            callback(null, this.changes);

        }
    );
};

// Delete project
const deleteProject = (id, callback) => {

    db.run(
        "DELETE FROM projects WHERE id = ?",
        [id],
        function(err) {

            if (err) {
                callback(err);
                return;
            }

            callback(null, this.changes);

        }
    );

};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
