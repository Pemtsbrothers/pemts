// =====================================
// Samuel OpenRouter Adapter
// PEMTS Atlas
// =====================================

const Adapter = require("./adapter");

const {
    getProviderConfig,
    getProviderApiKey
} = require("../config");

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

            throw new Error(
                "OpenRouter requires a non-empty request."
            );

        }

        if (!this.apiKey) {

            throw new Error(
                "OpenRouter API key is not configured."
            );

        }

        if (!this.config.model) {

            throw new Error(
                "SAMUEL_MODEL is not configured."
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

                throw new Error(
                    "OpenRouter returned an invalid response."
                );

            }

            if (!response.ok) {

                const providerMessage =
                    data?.error?.message ||
                    "OpenRouter request failed.";

                const error =
                    new Error(providerMessage);

                error.code =
                    response.status === 401
                        ? "PROVIDER_AUTH_ERROR"
                        : response.status === 429
                            ? "PROVIDER_RATE_LIMITED"
                            : "PROVIDER_REQUEST_ERROR";

                error.provider =
                    "OpenRouter";

                error.status =
                    response.status;

                throw error;

            }

            const message =
                data?.choices?.[0]?.message?.content;

            if (
                typeof message !== "string" ||
                message.trim().length === 0
            ) {

                const error =
                    new Error(
                        "OpenRouter returned no usable response."
                    );

                error.code =
                    "PROVIDER_BAD_RESPONSE";

                error.provider =
                    "OpenRouter";

                throw error;

            }

            return {

                provider: "OpenRouter",

                model:
                    data.model ||
                    this.config.model,

                message,

                usage:
                    data.usage || null

            };

        } catch (error) {

            if (error.name === "AbortError") {

                const timeoutError =
                    new Error(
                        "OpenRouter request timed out."
                    );

                timeoutError.code =
                    "PROVIDER_TIMEOUT";

                timeoutError.provider =
                    "OpenRouter";

                throw timeoutError;

            }

            throw error;

        } finally {

            clearTimeout(timeout);

        }

    }

}

module.exports = OpenRouterAdapter;