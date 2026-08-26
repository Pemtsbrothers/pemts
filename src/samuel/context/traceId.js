// =====================================
// Samuel Trace ID
// PEMTS Atlas
// =====================================

const crypto =
    require("crypto");

// =====================================
// Generate Trace ID
// =====================================

function generateTraceId() {

    return `trace-${crypto.randomUUID()}`;

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    generateTraceId

};