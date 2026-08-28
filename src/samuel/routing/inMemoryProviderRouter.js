// =====================================
// Samuel In-Memory Provider Router
// PEMTS Atlas
// =====================================

const SamuelProviderRouter =
    require("./providerRouter");

// =====================================
// In-Memory Provider Router
// =====================================

class SamuelInMemoryProviderRouter
    extends SamuelProviderRouter {

    constructor(providers = {}) {

        super();

        if (
            !providers ||
            typeof providers !== "object" ||
            Array.isArray(providers)
        ) {

            throw new Error(
                "Samuel provider router requires a providers object."
            );

        }

        this.providers = {};

        for (
            const [key, provider]
            of Object.entries(providers)
        ) {

            this.register(
                key,
                provider
            );

        }

    }

    // =====================================
    // Register Provider
    // =====================================

    register(
        providerKey,
        provider
    ) {

        this.validateProviderKey(
            providerKey
        );

        this.validateProvider(
            provider
        );

        const key =
            this.normalizeProviderKey(
                providerKey
            );

        this.providers[key] = {

            key,

            provider,

            capabilities:
                null

        };

        return provider;

    }

    // =====================================
    // Register Provider Definition
    // =====================================

    registerDefinition(definition) {

        this.validateProviderDefinition(
            definition
        );

        const key =
            this.normalizeProviderKey(
                definition.key
            );

        this.providers[key] = {

            key,

            provider:
                definition.provider,

            capabilities:
                definition.capabilities ||
                null

        };

        return definition;

    }

    // =====================================
    // Unregister Provider
    // =====================================

    unregister(providerKey) {

        this.validateProviderKey(
            providerKey
        );

        const key =
            this.normalizeProviderKey(
                providerKey
            );

        const definition =
            this.providers[key] ||
            null;

        delete this.providers[key];

        return definition
            ? definition.provider
            : null;

    }

    // =====================================
    // Resolve Provider
    // =====================================

    resolve(providerKey) {

        const definition =
            this.resolveDefinition(
                providerKey
            );

        return definition.provider;

    }

    // =====================================
    // Resolve Provider Definition
    // =====================================

    resolveDefinition(providerKey) {

        this.validateProviderKey(
            providerKey
        );

        const key =
            this.normalizeProviderKey(
                providerKey
            );

        const definition =
            this.providers[key];

        if (!definition) {

            throw new Error(
                `Samuel provider is not registered: ${key}`
            );

        }

        return definition;

    }

    // =====================================
    // Check Provider
    // =====================================

    has(providerKey) {

        this.validateProviderKey(
            providerKey
        );

        return Boolean(
            this.providers[
                this.normalizeProviderKey(
                    providerKey
                )
            ]
        );

    }

    // =====================================
    // List Providers
    // =====================================

    list() {

        return Object.keys(
            this.providers
        );

    }

    // =====================================
    // List Provider Definitions
    // =====================================

    listDefinitions() {

        return Object.values(
            this.providers
        ).map(
            definition => ({
                key:
                    definition.key,

                provider:
                    definition.provider,

                capabilities:
                    definition.capabilities
            })
        );

    }

    // =====================================
    // Validate Provider Key
    // =====================================

    validateProviderKey(providerKey) {

        if (
            typeof providerKey !== "string" ||
            providerKey.trim() === ""
        ) {

            throw new Error(
                "Samuel provider router requires a provider key."
            );

        }

    }

    // =====================================
    // Normalize Provider Key
    // =====================================

    normalizeProviderKey(providerKey) {

        return providerKey
            .trim()
            .toLowerCase();

    }

    // =====================================
    // Validate Provider
    // =====================================

    validateProvider(provider) {

        if (
            !provider ||
            typeof provider.execute !== "function"
        ) {

            throw new Error(
                "Samuel provider router provider must implement execute()."
            );

        }

    }

    // =====================================
    // Validate Provider Definition
    // =====================================

    validateProviderDefinition(
        definition
    ) {

        if (
            !definition ||
            typeof definition !== "object" ||
            Array.isArray(definition)
        ) {

            throw new Error(
                "Samuel provider router requires a provider definition."
            );

        }

        this.validateProviderKey(
            definition.key
        );

        this.validateProvider(
            definition.provider
        );

        if (
            definition.capabilities !== null &&
            definition.capabilities !== undefined &&
            (
                typeof definition.capabilities !== "object" ||
                Array.isArray(definition.capabilities)
            )
        ) {

            throw new Error(
                "Samuel provider router capabilities must be an object."
            );

        }

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryProviderRouter;