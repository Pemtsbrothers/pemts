// =====================================
// Samuel Execution ID
// PEMTS Atlas
// =====================================

const crypto = require("crypto");

// =====================================
// Generate Execution ID
// =====================================

function generateExecutionId() {

    return `exec-${crypto.randomUUID()}`;

}

// =====================================
// Public Interface
// =====================================

module.exports = {
    generateExecutionId
};