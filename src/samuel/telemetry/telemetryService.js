// =====================================
// Samuel Telemetry Service Contract
// PEMTS Atlas
// =====================================

class SamuelTelemetryService {

    // =====================================
    // Record Telemetry Event
    // =====================================

    async record(event) {

        throw new Error(
            "Samuel telemetry service must implement record()."
        );

    }

    // =====================================
    // Read Telemetry
    // =====================================

    async read(filters = {}) {

        throw new Error(
            "Samuel telemetry service must implement read()."
        );

    }

    // =====================================
    // Find By Request
    // =====================================

    async findByRequestId(requestId) {

        throw new Error(
            "Samuel telemetry service must implement findByRequestId()."
        );

    }

    // =====================================
    // Find By Trace
    // =====================================

    async findByTraceId(traceId) {

        throw new Error(
            "Samuel telemetry service must implement findByTraceId()."
        );

    }

    // =====================================
    // Find By Execution
    // =====================================

    async findByExecutionId(executionId) {

        throw new Error(
            "Samuel telemetry service must implement findByExecutionId()."
        );

    }

    // =====================================
    // Read Metrics
    // =====================================

    async getMetrics() {

        throw new Error(
            "Samuel telemetry service must implement getMetrics()."
        );

    }

    // =====================================
    // Reset Metrics
    // =====================================

    async resetMetrics() {

        throw new Error(
            "Samuel telemetry service must implement resetMetrics()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelTelemetryService;