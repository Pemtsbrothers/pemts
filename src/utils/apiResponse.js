// =====================================
// Standard API Response Utility
// =====================================

function successResponse(
    res,
    data = null,
    message = "Request successful.",
    statusCode = 200,
    meta = {}
) {

    return res.status(statusCode).json({
        success: true,
        message,
        data,
        meta: {
            timestamp: new Date().toISOString(),
            ...meta
        }
    });

}

function errorResponse(
    res,
    message = "Something went wrong.",
    statusCode = 500,
    errors = null
) {

    return res.status(statusCode).json({
        success: false,
        message,
        data: null,
        errors,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

}

module.exports = {
    successResponse,
    errorResponse
};