// =====================================
// Samuel Response Contract
// PEMTS Atlas
// =====================================

class SamuelResponse {

    constructor({
        requestId = null,
        identity = "Samuel",
        provider = null,
        result = null,
        metadata = {},
        execution = null
    } = {}) {

        this.requestId =
            requestId;

        this.identity =
            identity;

        this.provider =
            provider;

        this.result =
            result;

        this.metadata =
            metadata || {};

        this.execution =
            execution;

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

            identity:
                this.identity,

            provider:
                this.provider,

            result:
                this.result,

            metadata:
                this.metadata,

            execution:
                this.execution

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelResponse;