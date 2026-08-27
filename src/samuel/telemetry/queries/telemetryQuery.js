// =====================================
// Samuel Telemetry Query Contract
// PEMTS Atlas
// =====================================

class SamuelTelemetryQuery {

    // =====================================
    // Read Telemetry
    // =====================================

    async read(filters = {}) {

        throw new Error(
            "Samuel telemetry query must implement read()."
        );

    }

    // =====================================
    // Find By Request
    // =====================================

    async findByRequestId(requestId) {

        throw new Error(
            "Samuel telemetry query must implement findByRequestId()."
        );

    }

    // =====================================
    // Find By Trace
    // =====================================

    async findByTraceId(traceId) {

        throw new Error(
            "Samuel telemetry query must implement findByTraceId()."
        );

    }

    // =====================================
    // Find By Execution
    // =====================================

    async findByExecutionId(executionId) {

        throw new Error(
            "Samuel telemetry query must implement findByExecutionId()."
        );

    }

}

module.exports =
    SamuelTelemetryQuery;