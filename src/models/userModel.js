const db = require("../config/database");

function createUser(fullName, email, password, role = "user") {
    return new Promise((resolve, reject) => {

        db.run(
            `INSERT INTO users (fullName, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [fullName, email, password, role],
            function (err) {

                if (err) return reject(err);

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

function findUserByEmail(email) {
    return new Promise((resolve, reject) => {

        db.get(
            "SELECT * FROM users WHERE email = ?",
            [email],
            (err, row) => {

                if (err) return reject(err);

                resolve(row);

            }
        );

    });
}

function findUserById(id) {
    return new Promise((resolve, reject) => {

        db.get(
            `SELECT
                id,
                fullName,
                email,
                role,
                createdAt
             FROM users
             WHERE id = ?`,
            [id],
            (err, row) => {

                if (err) return reject(err);

                resolve(row);

            }
        );

    });
}

module.exports = {
    createUser,
    findUserByEmail,
    findUserById
};
