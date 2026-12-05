// =====================================
// Samuel Telemetry Observer
// PEMTS Atlas
// =====================================

const {
    SamuelTelemetryRecord,
    TELEMETRY_EVENT_TYPES
} = require("./telemetryRecord");

// =====================================
// Telemetry Observer
// =====================================

class SamuelTelemetryObserver {

    constructor({

        sink = null,

        metricsCollector = null

    } = {}) {

        if (
            sink !== null &&
            typeof sink.write !== "function"
        ) {

            throw new Error(
                "Samuel telemetry observer sink must implement write()."
            );

        }

        if (
            metricsCollector !== null &&
            typeof metricsCollector.record !== "function"
        ) {

            throw new Error(
                "Samuel telemetry observer metrics collector must implement record()."
            );

        }

        this.sink =
            sink;

        this.metricsCollector =
            metricsCollector;

    }

    // =====================================
    // Observe Execution Event
    // =====================================

    async observe(event) {

        if (!event) {

            throw new Error(
                "Samuel telemetry observer requires an event."
            );

        }

        if (
            !Object.values(
                TELEMETRY_EVENT_TYPES
            ).includes(event.type)
        ) {

            throw new Error(
                `Unsupported Samuel telemetry event type: ${event.type}`
            );

        }

        if (!event.execution) {

            throw new Error(
                "Samuel telemetry observer requires execution data."
            );

        }

        const execution =
            event.execution;

        const record =
            new SamuelTelemetryRecord({

                type:
                    event.type,

                requestId:
                    execution.requestId,

                traceId:
                    execution.traceId,

                executionId:
                    execution.executionId,

                provider:
                    execution.provider,

                model:
                    execution.model,

                status:
                    execution.status,

                startedAt:
                    execution.startedAt,

                completedAt:
                    execution.completedAt,

                durationMs:
                    execution.durationMs,

                error:
                    this.serializeError(
                        event.error
                    ),

                failureStage:
                    event.failureStage,

                occurredAt:
                    event.occurredAt

            });

        // =====================================
        // Persist Telemetry
        // =====================================

        let sinkError = null;

        if (this.sink !== null) {

            try {

                await this.sink.write(
                    record
                );

            } catch (error) {

                sinkError = error;

            }

        }

        // =====================================
        // Record Metrics
        // =====================================

        let metricsError = null;

        if (this.metricsCollector !== null) {

            try {

                await this.metricsCollector.record(
                    record
                );

            } catch (error) {

                metricsError = error;

            }

        }

        // =====================================
        // Resolve Destination Failures
        // =====================================

        if (sinkError !== null) {

            throw sinkError;

        }

        if (metricsError !== null) {

            throw metricsError;

        }

        return record;

    }

    // =====================================
    // Serialize Event Error
    // =====================================

    serializeError(error) {

        if (!error) {

            return null;

        }

        if (
            typeof error.toJSON === "function"
        ) {

            return error.toJSON();

        }

        return {

            name:
                error.name ||
                "Error",

            message:
                error.message ||
                String(error)

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelTelemetryObserver;
