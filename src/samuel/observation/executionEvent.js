// =====================================
// Samuel Execution Observation Event
// PEMTS Atlas
// =====================================

const EXECUTION_EVENT_TYPES = Object.freeze({

    STARTED:
        "execution.started",

    COMPLETED:
        "execution.completed",

    FAILED:
        "execution.failed"

});

// =====================================
// Execution Event
// =====================================

class SamuelExecutionEvent {

    constructor({

        type,

        execution,

        error = null,

        failureStage = null

    } = {}) {

        if (
            !Object.values(
                EXECUTION_EVENT_TYPES
            ).includes(type)
        ) {

            throw new Error(
                `Unsupported Samuel execution event type: ${type}`
            );

        }

        if (!execution) {

            throw new Error(
                "Samuel execution event requires an execution context."
            );

        }

        this.type =
            type;

        this.execution =
            execution;

        this.error =
            error;

        this.failureStage =
            failureStage;

        this.occurredAt =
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

            execution:
                this.execution,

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

    SamuelExecutionEvent,

    EXECUTION_EVENT_TYPES

};