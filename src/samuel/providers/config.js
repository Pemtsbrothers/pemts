// =====================================
// Samuel AI Provider Configuration
// PEMTS Atlas
// =====================================

const SUPPORTED_PROVIDERS = Object.freeze([
    "test",
    "openrouter",
    "openai",
    "anthropic"
]);

// =====================================
// Provider Configuration
// =====================================

function getProviderConfig() {

    const provider =
        (process.env.SAMUEL_PROVIDER || "test")
            .trim()
            .toLowerCase();

    if (!SUPPORTED_PROVIDERS.includes(provider)) {

        throw new Error(
            `Unsupported Samuel provider: ${provider}`
        );

    }

    const model =
        process.env.SAMUEL_MODEL
            ? process.env.SAMUEL_MODEL.trim()
            : null;

    const timeout =
        Number(
            process.env.SAMUEL_PROVIDER_TIMEOUT || 30000
        );

    if (
        !Number.isFinite(timeout) ||
        timeout <= 0
    ) {

        throw new Error(
            "SAMUEL_PROVIDER_TIMEOUT must be a positive number."
        );

    }

    return {
        provider,
        model,
        timeout
    };

}

// =====================================
// Provider API Key
// =====================================

function getProviderApiKey(provider) {

    const normalizedProvider =
        String(provider || "")
            .trim()
            .toLowerCase();

    const keys = {

        openrouter:
            process.env.OPENROUTER_API_KEY,

        openai:
            process.env.OPENAI_API_KEY,

        anthropic:
            process.env.ANTHROPIC_API_KEY

    };

    return keys[normalizedProvider] || null;

}

// =====================================
// Public Interface
// =====================================

module.exports = {
    SUPPORTED_PROVIDERS,
    getProviderConfig,
    getProviderApiKey
};
