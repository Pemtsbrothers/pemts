// =====================================
// Samuel AI Provider Configuration
// PEMTS Atlas
// =====================================

function getProviderConfig() {

    const provider =
        (process.env.SAMUEL_PROVIDER || "test")
            .trim()
            .toLowerCase();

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

function getProviderApiKey(provider) {

    const keys = {

        openrouter:
            process.env.OPENROUTER_API_KEY,

        openai:
            process.env.OPENAI_API_KEY,

        anthropic:
            process.env.ANTHROPIC_API_KEY

    };

    return keys[provider] || null;

}

module.exports = {
    getProviderConfig,
    getProviderApiKey
};