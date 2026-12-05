// =====================================
// Samuel Telemetry Record Contract
// PEMTS Atlas
// =====================================

const TELEMETRY_EVENT_TYPES = Object.freeze({

    EXECUTION_STARTED:
        "execution.started",

    EXECUTION_COMPLETED:
        "execution.completed",

    EXECUTION_FAILED:
        "execution.failed"

});

// =====================================
// Telemetry Record
// =====================================

class SamuelTelemetryRecord {

    constructor({

        type,

        requestId = null,

        traceId = null,

        executionId = null,

        provider = null,

        model = null,

        status = null,

        startedAt = null,

        completedAt = null,

        durationMs = null,

        error = null,

        failureStage = null,

        occurredAt = null

    } = {}) {

        if (
            !Object.values(
                TELEMETRY_EVENT_TYPES
            ).includes(type)
        ) {

            throw new Error(
                `Unsupported Samuel telemetry event type: ${type}`
            );

        }

        this.type =
            type;

        this.requestId =
            requestId;

        this.traceId =
            traceId;

        this.executionId =
            executionId;

        this.provider =
            provider;

        this.model =
            model;

        this.status =
            status;

        this.startedAt =
            startedAt;

        this.completedAt =
            completedAt;

        this.durationMs =
            durationMs;

        this.error =
            error;

        this.failureStage =
            failureStage;

        this.occurredAt =
            occurredAt ||
            new Date().toISOString();

        Object.freeze(this);

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {

            type:
                this.type,

            requestId:
                this.requestId,

            traceId:
                this.traceId,

            executionId:
                this.executionId,

            provider:
                this.provider,

            model:
                this.model,

            status:
                this.status,

            startedAt:
                this.startedAt,

            completedAt:
                this.completedAt,

            durationMs:
                this.durationMs,

            error:
                this.error,

            failureStage:
                this.failureStage,

            occurredAt:
                this.occurredAt

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    SamuelTelemetryRecord,

    TELEMETRY_EVENT_TYPES

};