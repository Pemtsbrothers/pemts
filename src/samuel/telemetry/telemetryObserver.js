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

    constructor(sink) {

        if (!sink) {

            throw new Error(
                "Samuel telemetry observer requires a telemetry sink."
            );

        }

        if (
            typeof sink.write !== "function"
        ) {

            throw new Error(
                "Samuel telemetry sink must implement write()."
            );

        }

        this.sink =
            sink;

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

        const error =
            this.serializeError(
                event.error
            );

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

                error,

                occurredAt:
                    event.occurredAt

            });

        await this.sink.write(
            record
        );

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