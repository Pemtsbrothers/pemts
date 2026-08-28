// =====================================
// Samuel Default Provider Capability
// PEMTS Atlas
// =====================================

const SamuelProviderCapability =
    require("./providerCapability");

// =====================================
// Default Provider Capability
// =====================================

class SamuelDefaultProviderCapability
    extends SamuelProviderCapability {

    constructor(capabilities = {}) {

        super();

        if (
            !capabilities ||
            typeof capabilities !== "object" ||
            Array.isArray(capabilities)
        ) {

            throw new Error(
                "Samuel provider capability requires a capabilities object."
            );

        }

        this.capabilities = {
            ...capabilities
        };

    }

    // =====================================
    // Describe Provider Capabilities
    // =====================================

    describe(provider) {

        if (!provider) {

            throw new Error(
                "Samuel provider capability requires a provider."
            );

        }

        if (
            typeof provider.execute !== "function"
        ) {

            throw new Error(
                "Samuel provider capability provider must implement execute()."
            );

        }

        return {

            provider:
                typeof provider.getName === "function"
                    ? provider.getName()
                    : provider.name || null,

            capabilities:
                {
                    ...this.capabilities
                }

        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelDefaultProviderCapability;