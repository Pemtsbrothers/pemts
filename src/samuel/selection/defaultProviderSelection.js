// =====================================
// Samuel Default Provider Selection
// PEMTS Atlas
// =====================================

const SamuelProviderSelection =
    require("./providerSelection");

// =====================================
// Default Provider Selection
// =====================================

class SamuelDefaultProviderSelection
    extends SamuelProviderSelection {

    constructor(providerKey) {

        super();

        if (
            typeof providerKey !== "string" ||
            providerKey.trim() === ""
        ) {

            throw new Error(
                "Samuel default provider selection requires a provider key."
            );

        }

        this.providerKey =
            providerKey
                .trim()
                .toLowerCase();

    }

    // =====================================
    // Select Provider Key
    // =====================================

    select(
        request,
        availableProviders = []
    ) {

        if (
            !Array.isArray(availableProviders)
        ) {

            throw new Error(
                "Samuel provider selection requires an available providers list."
            );

        }

        if (
            availableProviders.length === 0
        ) {

            throw new Error(
                "Samuel provider selection requires at least one available provider."
            );

        }

        const normalizedProviders =
            availableProviders.map(
                providerKey =>
                    String(providerKey)
                        .trim()
                        .toLowerCase()
            );

        if (
            !normalizedProviders.includes(
                this.providerKey
            )
        ) {

            throw new Error(
                `Samuel selected provider is not available: ${this.providerKey}`
            );

        }

        return this.providerKey;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelDefaultProviderSelection;