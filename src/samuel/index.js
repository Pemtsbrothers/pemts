// =====================================
// Samuel AI
// PEMTS Atlas
// =====================================

const identity =
    require("./core/identity");

const SamuelOrchestrator =
    require("./core/orchestrator");

const AIProvider =
    require("./providers/provider");

const SamuelTelemetryService =
    require("./telemetry/telemetryService");

const SamuelInMemoryTelemetryService =
    require("./telemetry/inMemoryTelemetryService");

// =====================================
// Samuel Public Interface
// =====================================

module.exports = {

    identity,

    SamuelOrchestrator,

    AIProvider,

    SamuelTelemetryService,

    SamuelInMemoryTelemetryService

};