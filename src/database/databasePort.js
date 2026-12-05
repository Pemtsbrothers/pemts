const REQUIRED_OPERATIONS = [
    "query",
    "execute",
    "transaction",
    "close"
];

function assertDatabasePort(adapter) {
    if (!adapter || typeof adapter !== "object") {
        throw new TypeError("Database adapter must be an object.");
    }

    const missing = REQUIRED_OPERATIONS.filter(
        operation => typeof adapter[operation] !== "function"
    );

    if (missing.length > 0) {
        throw new TypeError(
            `Database adapter is missing operations: ${missing.join(", ")}`
        );
    }

    return adapter;
}

module.exports = {
    REQUIRED_OPERATIONS,
    assertDatabasePort
};
