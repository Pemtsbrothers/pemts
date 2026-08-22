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
        metadata = {}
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
                this.metadata

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelResponse;