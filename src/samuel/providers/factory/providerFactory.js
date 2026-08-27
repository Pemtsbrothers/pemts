// =====================================
// Samuel Provider Factory
// PEMTS Atlas
// =====================================

const {
    getProviderConfig
} = require("../config");

const AdapterProvider =
    require("../adapterProvider");

const TestAdapter =
    require("../adapters/testAdapter");

const OpenRouterAdapter =
    require("../adapters/openrouterAdapter");

// =====================================
// Create Provider
// =====================================

function createProvider() {

    const config =
        getProviderConfig();

    switch (config.provider) {

        // =====================================
        // Test Provider
        // =====================================

        case "test":

            return new AdapterProvider(
                new TestAdapter()
            );

        // =====================================
        // OpenRouter Provider
        // =====================================

        case "openrouter":

            return new AdapterProvider(
                new OpenRouterAdapter()
            );

        // =====================================
        // OpenAI
        // =====================================

        case "openai":

            throw new Error(
                "OpenAI provider is not implemented yet."
            );

        // =====================================
        // Anthropic
        // =====================================

        case "anthropic":

            throw new Error(
                "Anthropic provider is not implemented yet."
            );

        // =====================================
        // Unsupported Provider
        // =====================================

        default:

            throw new Error(
                `Unsupported Samuel provider: ${config.provider}`
            );

    }

}

// =====================================
// Create Provider Definition
// =====================================

function createProviderDefinition() {

    const config =
        getProviderConfig();

    const provider =
        createProvider();

    return {

        key:
            config.provider,

        provider

    };

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    createProvider,

    createProviderDefinition

};