function createProjectModel(database) {
    if (
        !database ||
        typeof database.query !== "function" ||
        typeof database.execute !== "function"
    ) {
        throw new TypeError("A compatible database port is required.");
    }

    async function getAllProjects() {
        return database.query(
            `
            SELECT *
            FROM projects
            ORDER BY id DESC
            `
        );
    }

    async function getProjectById(id) {
        const rows = await database.query(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            `,
            [id]
        );

        return rows[0] ?? undefined;
    }

    async function createProject(project) {
        const rows = await database.query(
            `
            INSERT INTO projects (
                name,
                category,
                status,
                description
            )
            VALUES (?, ?, ?, ?)
            RETURNING id
            `,
            [
                project.name,
                project.category,
                project.status,
                project.description
            ]
        );

        if (!rows[0] || rows[0].id == null) {
            throw new Error("Project insert did not return a generated ID.");
        }

        return {
            id: rows[0].id,
            ...project
        };
    }

    async function updateProject(id, project) {
        const result = await database.execute(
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
            ]
        );

        if (result.changes === 0) {
            return null;
        }

        return {
            id,
            ...project
        };
    }

    async function deleteProject(id) {
        const result = await database.execute(
            `
            DELETE FROM projects
            WHERE id = ?
            `,
            [id]
        );

        return result.changes > 0;
    }

    async function countProjects() {
        const rows = await database.query(
            `
            SELECT COUNT(*) AS total
            FROM projects
            `
        );

        return rows[0].total;
    }

    return {
        getAllProjects,
        getProjectById,
        createProject,
        updateProject,
        deleteProject,
        countProjects
    };
}

module.exports = { createProjectModel };
