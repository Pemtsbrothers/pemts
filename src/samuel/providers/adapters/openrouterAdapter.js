// =====================================
// Samuel OpenRouter Adapter
// PEMTS Atlas
// =====================================

const Adapter = require("./adapter");

const {
    getProviderConfig,
    getProviderApiKey
} = require("../config");

const {
    ProviderError,
    PROVIDER_ERROR_CODES
} = require("../../errors/providerError");

// =====================================
// OpenRouter Adapter
// =====================================

class OpenRouterAdapter extends Adapter {

    constructor() {

        super("OpenRouter");

        this.config = getProviderConfig();

        this.apiKey =
            getProviderApiKey("openrouter");

        this.endpoint =
            "https://openrouter.ai/api/v1/chat/completions";

    }

    // =====================================
    // Execute Request
    // =====================================

    async execute(request) {

        if (
            typeof request !== "string" ||
            request.trim().length === 0
        ) {

            throw new ProviderError(
                "OpenRouter requires a non-empty request.",
                {
                    code:
                        PROVIDER_ERROR_CODES.REQUEST,

                    provider:
                        "OpenRouter"
                }
            );

        }

        if (!this.apiKey) {

            throw new ProviderError(
                "OpenRouter API key is not configured.",
                {
                    code:
                        PROVIDER_ERROR_CODES.CONFIGURATION,

                    provider:
                        "OpenRouter"
                }
            );

        }

        if (!this.config.model) {

            throw new ProviderError(
                "SAMUEL_MODEL is not configured.",
                {
                    code:
                        PROVIDER_ERROR_CODES.CONFIGURATION,

                    provider:
                        "OpenRouter"
                }
            );

        }

        const controller =
            new AbortController();

        const timeout =
            setTimeout(
                () => controller.abort(),
                this.config.timeout
            );

        try {

            const response =
                await fetch(
                    this.endpoint,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${this.apiKey}`
                        },

                        body: JSON.stringify({

                            model:
                                this.config.model,

                            messages: [
                                {
                                    role: "user",
                                    content: request
                                }
                            ]

                        }),

                        signal:
                            controller.signal
                    }
                );

            let data;

            try {

                data =
                    await response.json();

            } catch (error) {

                throw new ProviderError(
                    "OpenRouter returned an invalid response.",
                    {
                        code:
                            PROVIDER_ERROR_CODES.BAD_RESPONSE,

                        provider:
                            "OpenRouter",

                        cause:
                            error
                    }
                );

            }

            if (!response.ok) {

                const providerMessage =
                    data?.error?.message ||
                    "OpenRouter request failed.";

                let code =
                    PROVIDER_ERROR_CODES.REQUEST;

                if (response.status === 401) {

                    code =
                        PROVIDER_ERROR_CODES.AUTHENTICATION;

                } else if (response.status === 429) {

                    code =
                        PROVIDER_ERROR_CODES.RATE_LIMITED;

                }

                throw new ProviderError(
                    providerMessage,
                    {
                        code,

                        provider:
                            "OpenRouter",

                        status:
                            response.status
                    }
                );

            }

            const message =
                data?.choices?.[0]?.message?.content;

            if (
                typeof message !== "string" ||
                message.trim().length === 0
            ) {

                throw new ProviderError(
                    "OpenRouter returned no usable response.",
                    {
                        code:
                            PROVIDER_ERROR_CODES.BAD_RESPONSE,

                        provider:
                            "OpenRouter"
                    }
                );

            }

            return {

                provider:
                    "OpenRouter",

                model:
                    data.model ||
                    this.config.model,

                message,

                usage:
                    data.usage || null

            };

        } catch (error) {

            if (
                error instanceof ProviderError
            ) {

                throw error;

            }

            if (
                error.name === "AbortError"
            ) {

                throw new ProviderError(
                    "OpenRouter request timed out.",
                    {
                        code:
                            PROVIDER_ERROR_CODES.TIMEOUT,

                        provider:
                            "OpenRouter",

                        cause:
                            error
                    }
                );

            }

            throw new ProviderError(
                error.message ||
                    "OpenRouter request failed.",
                {
                    code:
                        PROVIDER_ERROR_CODES.REQUEST,

                    provider:
                        "OpenRouter",

                    cause:
                        error
                }
            );

        } finally {

            clearTimeout(timeout);

        }

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    OpenRouterAdapter;