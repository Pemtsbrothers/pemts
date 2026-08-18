// =====================================
// Samuel AI
// PEMTS Atlas
// =====================================

const identity = require("./core/identity");
const SamuelOrchestrator = require("./core/orchestrator");
const AIProvider = require("./providers/provider");

// =====================================
// Samuel Public Interface
// =====================================

module.exports = {
    identity,
    SamuelOrchestrator,
    AIProvider
};