// =====================================
// Samuel Execution Context
// PEMTS Atlas
// =====================================

const {
    generateExecutionId
} = require("./executionId");

// =====================================
// Execution Lifecycle
// =====================================

const EXECUTION_STATUS = Object.freeze({

    RUNNING:
        "running",

    COMPLETED:
        "completed",

    FAILED:
        "failed"

});

// =====================================
// Execution Context
// =====================================

class SamuelExecutionContext {

    constructor({

        requestId = null,

        traceId = null,

        executionId = null,

        provider = null,

        model = null,

        metadata = {}

    } = {}) {

        this.requestId =
            requestId;

        this.traceId =
            traceId;

        this.executionId =
            executionId ||
            generateExecutionId();

        this.provider =
            provider;

        this.model =
            model;

        this.startedAt =
            new Date().toISOString();

        this.status =
            EXECUTION_STATUS.RUNNING;

        this.completedAt =
            null;

        this.durationMs =
            null;

        this.metadata =
            metadata || {};

        Object.freeze(this.metadata);

        Object.freeze(this);

    }

    // =====================================
    // Complete Execution
    // =====================================

    complete() {

        return this.#finalize(
            EXECUTION_STATUS.COMPLETED
        );

    }

    // =====================================
    // Fail Execution
    // =====================================

    fail() {

        return this.#finalize(
            EXECUTION_STATUS.FAILED
        );

    }

    // =====================================
    // Finalize Execution
    // =====================================

    #finalize(status) {

        if (
            this.status !==
            EXECUTION_STATUS.RUNNING
        ) {

            return this;

        }

        const completedAt =
            new Date();

        const startedAt =
            new Date(
                this.startedAt
            );

        const durationMs =
            Math.max(

                0,

                completedAt.getTime() -
                startedAt.getTime()

            );

        const context =
            Object.create(
                SamuelExecutionContext.prototype
            );

        Object.assign(

            context,

            this,

            {

                status,

                completedAt:
                    completedAt.toISOString(),

                durationMs

            }

        );

        Object.freeze(context);

        return context;

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {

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

            startedAt:
                this.startedAt,

            status:
                this.status,

            completedAt:
                this.completedAt,

            durationMs:
                this.durationMs,

            metadata:
                this.metadata

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    SamuelExecutionContext,

    EXECUTION_STATUS

};