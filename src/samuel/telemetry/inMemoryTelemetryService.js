// =====================================
// Samuel In-Memory Telemetry Service
// PEMTS Atlas
// =====================================

const SamuelTelemetryService =
    require("./telemetryService");

const SamuelTelemetryObserver =
    require("./telemetryObserver");

const SamuelInMemoryTelemetryQuery =
    require("./queries/inMemoryTelemetryQuery");

// =====================================
// Telemetry Service
// =====================================

class SamuelInMemoryTelemetryService
    extends SamuelTelemetryService {

    constructor({

        sink,

        metricsCollector

    } = {}) {

        super();

        // =====================================
        // Validate Sink
        // =====================================

        if (!sink) {

            throw new Error(
                "Samuel telemetry service requires a telemetry sink."
            );

        }

        if (
            typeof sink.write !== "function" ||
            typeof sink.read !== "function"
        ) {

            throw new Error(
                "Samuel telemetry service sink must implement write() and read()."
            );

        }

        // =====================================
        // Validate Metrics Collector
        // =====================================

        if (!metricsCollector) {

            throw new Error(
                "Samuel telemetry service requires a metrics collector."
            );

        }

        if (
            typeof metricsCollector.record !== "function" ||
            typeof metricsCollector.getMetrics !== "function" ||
            typeof metricsCollector.reset !== "function"
        ) {

            throw new Error(
                "Samuel telemetry service metrics collector must implement record(), getMetrics(), and reset()."
            );

        }

        // =====================================
        // Store Dependencies
        // =====================================

        this.sink =
            sink;

        this.metricsCollector =
            metricsCollector;

        // =====================================
        // Create Telemetry Observer
        // =====================================

        this.observer =
            new SamuelTelemetryObserver({

                sink:
                    this.sink,

                metricsCollector:
                    this.metricsCollector

            });

        // =====================================
        // Create Telemetry Query
        // =====================================

        this.query =
            new SamuelInMemoryTelemetryQuery(
                this.sink
            );

    }

    // =====================================
    // Record Telemetry Event
    // =====================================

    async record(event) {

        return this.observer.observe(
            event
        );

    }

    // =====================================
    // Read Telemetry
    // =====================================

    async read(filters = {}) {

        return this.query.read(
            filters
        );

    }

    // =====================================
    // Find By Request
    // =====================================

    async findByRequestId(requestId) {

        return this.query.findByRequestId(
            requestId
        );

    }

    // =====================================
    // Find By Trace
    // =====================================

    async findByTraceId(traceId) {

        return this.query.findByTraceId(
            traceId
        );

    }

    // =====================================
    // Find By Execution
    // =====================================

    async findByExecutionId(executionId) {

        return this.query.findByExecutionId(
            executionId
        );

    }

    // =====================================
    // Read Metrics
    // =====================================

    async getMetrics() {

        return this.metricsCollector.getMetrics();

    }

    // =====================================
    // Reset Metrics
    // =====================================

    async resetMetrics() {

        return this.metricsCollector.reset();

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryTelemetryService;