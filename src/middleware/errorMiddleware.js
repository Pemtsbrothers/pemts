// =====================================
// Global Error Handler
// =====================================

function errorHandler(err, req, res, next) {

    console.error(err);

    const statusCode = err.statusCode || err.status || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",
        data: null,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

}

module.exports = errorHandler;