function createServiceModel(database) {
    if (
        !database ||
        typeof database.query !== "function" ||
        typeof database.execute !== "function"
    ) {
        throw new TypeError("A compatible database port is required.");
    }

    async function getAllServices() {
        return database.query(
            `
            SELECT *
            FROM services
            ORDER BY id DESC
            `
        );
    }

    async function getServiceById(id) {
        const rows = await database.query(
            `
            SELECT *
            FROM services
            WHERE id = ?
            `,
            [id]
        );

        return rows[0] ?? undefined;
    }

    async function createService(name, description) {
        const rows = await database.query(
            `
            INSERT INTO services (name, description)
            VALUES (?, ?)
            RETURNING id
            `,
            [name, description]
        );

        if (!rows[0] || rows[0].id == null) {
            throw new Error("Service insert did not return a generated ID.");
        }

        return {
            id: rows[0].id,
            name,
            description
        };
    }

    async function countServices() {
        const rows = await database.query(
            `
            SELECT COUNT(*) AS total
            FROM services
            `
        );

        return rows[0].total;
    }

    return {
        getAllServices,
        getServiceById,
        createService,
        countServices
    };
}

module.exports = { createServiceModel };
