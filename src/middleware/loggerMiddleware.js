// =====================================
// Advanced Request Logger Middleware
// =====================================

function logger(req, res, next) {

    const start = Date.now();

    const timestamp = new Date().toISOString();

    const ip =
        req.headers["x-forwarded-for"] ||
        req.socket.remoteAddress ||
        "Unknown";

    console.log(
        `\n➡️  ${timestamp}`
    );

    console.log(
        `📥 ${req.method} ${req.originalUrl}`
    );

    console.log(
        `🌍 Client: ${ip}`
    );

    res.on("finish", () => {

        const duration = Date.now() - start;

        console.log(
            `📤 ${res.statusCode} (${duration}ms)`
        );

        console.log(
            "------------------------------------------"
        );

    });

    next();

}

module.exports = logger;
