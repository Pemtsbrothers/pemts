const db = require("../config/database");

exports.createUser = (user, callback) => {
    const sql = `
        INSERT INTO users (fullName, email, password)
        VALUES (?, ?, ?)
    `;

    db.run(
        sql,
        [user.fullName, user.email, user.password],
        function (err) {
            callback(err, this.lastID);
        }
    );
};
