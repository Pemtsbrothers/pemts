// =====================================
// Samuel Provider Error Contract
// PEMTS Atlas
// =====================================

const PROVIDER_ERROR_CODES = Object.freeze({

    AUTHENTICATION:
        "PROVIDER_AUTH_ERROR",

    RATE_LIMITED:
        "PROVIDER_RATE_LIMITED",

    TIMEOUT:
        "PROVIDER_TIMEOUT",

    REQUEST:
        "PROVIDER_REQUEST_ERROR",

    BAD_RESPONSE:
        "PROVIDER_BAD_RESPONSE",

    CONFIGURATION:
        "PROVIDER_CONFIGURATION_ERROR"

});

// =====================================
// Provider Error
// =====================================

class ProviderError extends Error {

    constructor(
        message,
        {
            code = PROVIDER_ERROR_CODES.REQUEST,
            provider = "Unknown",
            status = null,
            cause = null
        } = {}
    ) {

        super(message);

        this.name = "ProviderError";

        this.code = code;

        this.provider = provider;

        this.status = status;

        if (cause) {

            this.cause = cause;

        }

        Error.captureStackTrace?.(
            this,
            ProviderError
        );

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {

            name: this.name,

            message: this.message,

            code: this.code,

            provider: this.provider,

            status: this.status

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    ProviderError,

    PROVIDER_ERROR_CODES

};