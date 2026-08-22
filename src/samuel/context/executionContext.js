// =====================================
// Samuel Execution Context
// PEMTS Atlas
// =====================================

const {
    generateExecutionId
} = require("./executionId");

// =====================================
// Execution Context
// =====================================

class SamuelExecutionContext {

    constructor({
        requestId = null,
        executionId = null,
        provider = null,
        model = null,
        metadata = {}
    } = {}) {

        this.requestId =
            requestId;

        this.executionId =
            executionId ||
            generateExecutionId();

        this.provider =
            provider;

        this.model =
            model;

        this.startedAt =
            new Date().toISOString();

        this.metadata =
            metadata || {};

        Object.freeze(this.metadata);

        Object.freeze(this);

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {

            requestId:
                this.requestId,

            executionId:
                this.executionId,

            provider:
                this.provider,

            model:
                this.model,

            startedAt:
                this.startedAt,

            metadata:
                this.metadata

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelExecutionContext;