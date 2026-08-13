const db = require("../config/database");

// =====================================
// Create User
// =====================================

function createUser(fullName, email, password, role = "user") {

    return new Promise((resolve, reject) => {

        db.run(
            `
            INSERT INTO users (
                fullName,
                email,
                password,
                role
            )
            VALUES (?, ?, ?, ?)
            `,
            [fullName, email, password, role],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve({
                    id: this.lastID,
                    fullName,
                    email,
                    role
                });

            }
        );

    });

}

// =====================================
// Find User By Email
// =====================================

function findUserByEmail(email) {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT *
            FROM users
            WHERE email = ?
            `,
            [email],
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
// Find User By ID
// =====================================

function findUserById(id) {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT
                id,
                fullName,
                email,
                role,
                displayName,
                username,
                avatar,
                bio,
                createdAt
            FROM users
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
// Count All Users
// =====================================

function countUsers() {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT COUNT(*) AS total
            FROM users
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

// =====================================
// Get All Users
// =====================================

function getAllUsers() {

    return new Promise((resolve, reject) => {

        db.all(
            `
            SELECT
                id,
                fullName,
                email,
                role,
                displayName,
                username,
                avatar,
                bio,
                createdAt
            FROM users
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
// Update User Account
// =====================================

function updateUser(id, fullName, role) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            UPDATE users
            SET
                fullName = ?,
                role = ?
            WHERE id = ?
            `,
            [fullName, role, id],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve(this.changes);

            }
        );

    });

}

// =====================================
// Update User Profile
// =====================================

function updateUserProfile(
    id,
    displayName,
    username,
    avatar,
    bio
) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            UPDATE users
            SET
                displayName = ?,
                username = ?,
                avatar = ?,
                bio = ?
            WHERE id = ?
            `,
            [
                displayName,
                username,
                avatar,
                bio,
                id
            ],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve(this.changes);

            }
        );

    });

}

// =====================================
// Delete User
// =====================================

function deleteUser(id) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            DELETE FROM users
            WHERE id = ?
            `,
            [id],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve(this.changes);

            }
        );

    });

}

// =====================================
// Exports
// =====================================

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    countUsers,
    getAllUsers,
    updateUser,
    updateUserProfile,
    deleteUser
};