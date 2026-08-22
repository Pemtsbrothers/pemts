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
// Provider Factory
// =====================================

function createProvider() {

    const config =
        getProviderConfig();

    switch (config.provider) {

        case "test":

            return new AdapterProvider(
                new TestAdapter()
            );

        case "openrouter":

            return new AdapterProvider(
                new OpenRouterAdapter()
            );

        case "openai":

            throw new Error(
                "OpenAI provider is not implemented yet."
            );

        case "anthropic":

            throw new Error(
                "Anthropic provider is not implemented yet."
            );

        default:

            throw new Error(
                `Unsupported Samuel provider: ${config.provider}`
            );

    }

}

module.exports = {
    createProvider
};