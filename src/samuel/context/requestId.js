// =====================================
// Samuel Request ID
// PEMTS Atlas
// =====================================

const crypto =
    require("crypto");

// =====================================
// Generate Request ID
// =====================================

function generateRequestId() {

    return `req-${crypto.randomUUID()}`;

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    generateRequestId

};