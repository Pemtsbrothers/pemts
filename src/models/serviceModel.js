const db = require("../config/database");

// =====================================
// Get All Services
// =====================================

function getAllServices() {

    return new Promise((resolve, reject) => {

        db.all(
            `
            SELECT *
            FROM services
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
// Get Service By ID
// =====================================

function getServiceById(id) {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT *
            FROM services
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
// Create Service
// =====================================

function createService(name, description) {

    return new Promise((resolve, reject) => {

        db.run(
            `
            INSERT INTO services (
                name,
                description
            )
            VALUES (?, ?)
            `,
            [name, description],
            function (err) {

                if (err) {
                    return reject(err);
                }

                resolve({
                    id: this.lastID,
                    name,
                    description
                });

            }
        );

    });

}

// =====================================
// Count Services
// =====================================

function countServices() {

    return new Promise((resolve, reject) => {

        db.get(
            `
            SELECT COUNT(*) AS total
            FROM services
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
    getAllServices,
    getServiceById,
    createService,
    countServices
};