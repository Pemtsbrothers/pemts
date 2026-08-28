// =====================================
// Samuel Provider Factory
// PEMTS Atlas
// =====================================

const {
    getProviderConfig
} =
    require("../config");

const AdapterProvider =
    require("../adapterProvider");

const TestAdapter =
    require("../adapters/testAdapter");

const OpenRouterAdapter =
    require("../adapters/openrouterAdapter");

const SamuelDefaultProviderCapability =
    require("../../capabilities/defaultProviderCapability");

// =====================================
// Provider Capability Definitions
// =====================================

const PROVIDER_CAPABILITIES =
    Object.freeze({

        test:
            Object.freeze({

                chat:
                    true,

                text:
                    true,

                streaming:
                    false

            }),

        openrouter:
            Object.freeze({

                chat:
                    true,

                text:
                    true,

                streaming:
                    false

            })

    });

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
// Create Provider Capability
// =====================================

function createProviderCapability(
    providerKey
) {

    const normalizedProviderKey =
        String(providerKey || "")
            .trim()
            .toLowerCase();

    const capabilities =
        PROVIDER_CAPABILITIES[
            normalizedProviderKey
        ];

    if (!capabilities) {

        throw new Error(
            `Samuel provider capabilities are not defined: ${normalizedProviderKey}`
        );

    }

    return new SamuelDefaultProviderCapability(
        capabilities
    );

}

// =====================================
// Create Provider Definition
// =====================================

function createProviderDefinition() {

    const config =
        getProviderConfig();

    const provider =
        createProvider();

    const capability =
        createProviderCapability(
            config.provider
        );

    const capabilities =
        capability.describe(
            provider
        );

    return {

        key:
            config.provider,

        provider,

        capabilities

    };

}

// =====================================
// Public Interface
// =====================================

module.exports = {

    createProvider,

    createProviderCapability,

    createProviderDefinition

};