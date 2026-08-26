// =====================================
// Samuel Request Contract
// PEMTS Atlas
// =====================================

const {
    generateRequestId
} = require("../context/requestId");

const {
    generateTraceId
} = require("../context/traceId");

// =====================================
// Request Contract
// =====================================

class SamuelRequest {

    constructor(input, options = {}) {

        if (
            typeof input !== "string" ||
            input.trim().length === 0
        ) {

            throw new Error(
                "Samuel request input must be a non-empty string."
            );

        }

        this.input =
            input.trim();

        this.source =
            options.source ||
            "unknown";

        this.requestId =
            options.requestId ||
            generateRequestId();

        this.traceId =
            options.traceId ||
            generateTraceId();

        this.metadata =
            options.metadata || {};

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

            traceId:
                this.traceId,

            input:
                this.input,

            source:
                this.source,

            metadata:
                this.metadata

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelRequest;