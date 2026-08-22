// =====================================
// Samuel Request Contract
// PEMTS Atlas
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
            null;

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