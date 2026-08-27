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

        this.providers[
            this.normalizeProviderKey(
                providerKey
            )
        ] = provider;

        return provider;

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

        const provider =
            this.providers[key] ||
            null;

        delete this.providers[key];

        return provider;

    }

    // =====================================
    // Resolve Provider
    // =====================================

    resolve(providerKey) {

        this.validateProviderKey(
            providerKey
        );

        const key =
            this.normalizeProviderKey(
                providerKey
            );

        const provider =
            this.providers[key];

        if (!provider) {

            throw new Error(
                `Samuel provider is not registered: ${key}`
            );

        }

        return provider;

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

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryProviderRouter;