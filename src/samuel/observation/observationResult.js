// =====================================
// Samuel Observation Result Contract
// PEMTS Atlas
// =====================================

const OBSERVATION_STATUS = Object.freeze({

    SUCCEEDED:
        "succeeded",

    FAILED:
        "failed"

});

// =====================================
// Normalize Observation Error
// =====================================

function serializeError(error) {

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

// =====================================
// Observation Result
// =====================================

class SamuelObservationResult {

    constructor({

        observerIndex = null,

        status,

        result = null,

        error = null

    } = {}) {

        if (
            !Object.values(
                OBSERVATION_STATUS
            ).includes(status)
        ) {

            throw new Error(
                `Unsupported Samuel observation status: ${status}`
            );

        }

        this.observerIndex =
            observerIndex;

        this.status =
            status;

        this.result =
            result;

        this.error =
            serializeError(error);

        Object.freeze(this);

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {

            observerIndex:
                this.observerIndex,

            status:
                this.status,

            result:
                this.result,

            error:
                this.error

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    SamuelObservationResult,

    OBSERVATION_STATUS

};