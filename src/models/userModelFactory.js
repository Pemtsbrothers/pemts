function createUserModel(database) {
    if (!database ||
        typeof database.query !== "function" ||
        typeof database.execute !== "function") {
        throw new TypeError("A compatible database port is required.");
    }

    async function createUser(fullName, email, password, role = "user") {
        const rows = await database.query(
            `INSERT INTO users (fullName, email, password, role)
             VALUES (?, ?, ?, ?)
             RETURNING id`,
            [fullName, email, password, role]
        );

        if (!rows[0] || rows[0].id == null) {
            throw new Error("User creation did not return an ID.");
        }

        return { id: rows[0].id, fullName, email, role };
    }

    async function findUserByEmail(email) {
        const rows = await database.query(
            `SELECT * FROM users WHERE email = ?`,
            [email]
        );

        return rows[0] ?? undefined;
    }

    async function findUserById(id) {
        const rows = await database.query(
            `SELECT id, fullName, email, role, displayName,
                    username, avatar, bio, createdAt
             FROM users WHERE id = ?`,
            [id]
        );

        return rows[0] ?? undefined;
    }

    async function countUsers() {
        const rows = await database.query(
            `SELECT COUNT(*) AS total FROM users`
        );

        return Number(rows[0].total);
    }

    async function getAllUsers() {
        return database.query(
            `SELECT id, fullName, email, role, displayName,
                    username, avatar, bio, createdAt
             FROM users ORDER BY id DESC`
        );
    }

    async function updateUser(id, fullName, role) {
        const result = await database.execute(
            `UPDATE users SET fullName = ?, role = ? WHERE id = ?`,
            [fullName, role, id]
        );

        return result.changes;
    }

    async function updateUserProfile(
        id, displayName, username, avatar, bio
    ) {
        const result = await database.execute(
            `UPDATE users
             SET displayName = ?, username = ?, avatar = ?, bio = ?
             WHERE id = ?`,
            [displayName, username, avatar, bio, id]
        );

        return result.changes;
    }

    async function deleteUser(id) {
        const result = await database.execute(
            `DELETE FROM users WHERE id = ?`,
            [id]
        );

        return result.changes;
    }

    return {
        createUser,
        findUserByEmail,
        findUserById,
        countUsers,
        getAllUsers,
        updateUser,
        updateUserProfile,
        deleteUser
    };
}

module.exports = { createUserModel };
