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

const SamuelCapabilityRequirement =
    require("./capabilityRequirement");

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

        this.capabilityRequirement =
            options.capabilityRequirement instanceof
            SamuelCapabilityRequirement
                ? options.capabilityRequirement
                : new SamuelCapabilityRequirement(
                    options.capabilityRequirement || {}
                );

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
                this.metadata,

            capabilityRequirement:
                this.capabilityRequirement.toJSON()

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelRequest;